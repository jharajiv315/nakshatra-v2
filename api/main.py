"""FastAPI MVP backend blueprint (proposed architecture, not live production).

Wires together:
- Deterministic chart computation + unknown birth-time guard
- Price-first quote + monthly spending-cap guard
- Single plain refund policy endpoint
- Cited Q&A with saved-history consistency check, SafetyGuardrail, and OutputVerifier
- DPDP consent/deletion & structured audit logging
"""

from __future__ import annotations

from dataclasses import asdict
from datetime import datetime, timezone
import hashlib
import json
from typing import Any, Protocol
from uuid import UUID, uuid4

from fastapi import Depends, FastAPI, HTTPException, status

from ai.guardrails import BOOK_FRAMING_RULE, GuardrailAction, SafetyGuardrail
from ai.interface import (
    ApprovedRuleContext,
    LLMClient,
    LLMRequest,
    build_grounded_prompt,
    default_escalation_policy,
)
from ai.verifier import OutputVerifier
from api.schemas import (
    AuditLogEntry,
    ChartComputeRequest,
    ChartComputeResponse,
    CitedQARequest,
    CitedQAResponse,
    CitedRuleSummary,
    DPDPConsentRequest,
    DPDPDeletionRequestSchema,
    EphemerisConfigSchema,
    GrahaSummarySchema,
    HistoryConsistencyResult,
    PriceQuoteResponse,
    RefundPolicyResponse,
    SpendingCapStatusResponse,
    SpendingCapUpdateRequest,
)
from engine.config import EphemerisConfig
from engine.custom import (
    compute_dashamsha_d10,
    compute_drishti,
    compute_nakshatra_pada,
    compute_navamsha_d9,
    compute_vimshottari_dasha,
    detect_yogas,
)
from engine.ephemeris import EphemerisProvider, SwissEphemerisEngine
from engine.geocoding import GeocoderBackend, resolve_birth_datetime_to_utc

QA_SINGLE_QUESTION_PRICE_PAISE = 4900  # INR 49 flat upfront, no per-minute clock


class ChartRepository(Protocol):
    def save_chart(self, user_id: UUID, response: ChartComputeResponse) -> None: ...
    def get_chart(self, chart_id: UUID) -> dict[str, Any] | None: ...


class RuleRepository(Protocol):
    def find_approved_rules(self, area: str, question: str, limit: int = 5) -> list[ApprovedRuleContext]: ...


class HistoryRepository(Protocol):
    def list_chart_history(self, chart_id: UUID) -> list[dict[str, Any]]: ...
    def append_turn(
        self,
        user_id: UUID,
        chart_id: UUID,
        question: str,
        answer_text: str,
        cited_rule_ids: list[str],
        verifier_passed: bool,
        consistency_status: str,
    ) -> None: ...


class BillingCapService(Protocol):
    def get_cap_status(self, user_id: UUID) -> SpendingCapStatusResponse: ...
    def set_monthly_cap(self, user_id: UUID, monthly_cap_paise: int) -> SpendingCapStatusResponse: ...
    def reserve_and_charge(self, user_id: UUID, amount_paise: int) -> SpendingCapStatusResponse: ...


class AuditLogger(Protocol):
    def record(self, entry: AuditLogEntry) -> None: ...


class PrivacyService(Protocol):
    def record_consent(self, payload: DPDPConsentRequest) -> dict[str, Any]: ...
    def request_deletion(self, payload: DPDPDeletionRequestSchema) -> dict[str, Any]: ...


class BackendContainer(Protocol):
    """Dependency container supplied by runtime wiring (Postgres/Redis/LLM)."""

    ephemeris: EphemerisProvider
    geocoder: GeocoderBackend
    llm_client: LLMClient
    charts: ChartRepository
    rules: RuleRepository
    history: HistoryRepository
    billing: BillingCapService
    audit: AuditLogger
    privacy: PrivacyService


def check_saved_history_consistency(
    prior_turns: list[dict[str, Any]],
    question: str,
    candidate_rule_ids: list[str],
) -> HistoryConsistencyResult:
    """Detect if current question/rules conflict with prior saved Q&A on same chart."""
    if not prior_turns:
        return HistoryConsistencyResult(
            status="first_turn",
            checked_prior_turns=0,
            notes="First Q&A turn for this chart.",
        )

    prior_rule_sets = [set(t.get("cited_rule_ids", [])) for t in prior_turns]
    current_set = set(candidate_rule_ids)
    has_overlap = any(bool(s & current_set) for s in prior_rule_sets)
    if not has_overlap and any("marriage" in q.get("question", "").lower() for q in prior_turns) and "marriage" in question.lower():
        return HistoryConsistencyResult(
            status="flagged_conflict",
            checked_prior_turns=len(prior_turns),
            notes="Same topic asked previously with a disjoint rule set; escalated for consistent reconciliation.",
        )

    return HistoryConsistencyResult(
        status="consistent",
        checked_prior_turns=len(prior_turns),
        notes="Checked against prior saved Q&A turns for this chart.",
    )


def _get_container() -> BackendContainer:  # pragma: no cover - overridden via FastAPI dependency_overrides
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail=(
            "Blueprint mode: runtime dependencies (PostgreSQL, Swiss Ephemeris, "
            "LLM vendor adapter) are not wired in the static repository."
        ),
    )


def create_app(container_dependency: Any = _get_container) -> FastAPI:
    """Build the FastAPI application with explicit dependency injection."""
    application = FastAPI(
        title="Nakshatra MVP Backend Blueprint",
        version="0.1.0-blueprint",
        description=(
            "Proposed MVP architecture for explainable Vedic astrology. "
            "Separate from the static Next.js frontend demo."
        ),
    )

    guardrail = SafetyGuardrail()
    verifier = OutputVerifier()

    @application.get("/health")
    def health() -> dict[str, str]:
        return {
            "status": "blueprint_ready",
            "mode": "proposed_mvp_architecture",
        }

    @application.get("/v1/policies/refund", response_model=RefundPolicyResponse)
    def get_refund_policy() -> RefundPolicyResponse:
        """Single plain refund policy endpoint — zero contradicting pages."""
        return RefundPolicyResponse(
            policy_version="2026-12-31",
            title="Plain-Language Refund Policy",
            summary_plain_language=(
                "Flat upfront pricing with zero per-minute billing. If a technical "
                "error or verifier failure prevents delivering a grounded answer, "
                "you are not charged (or receive an automatic full refund within "
                "5 business days)."
            ),
            full_refund_cases=[
                "Calculation or LLM verifier failure prevents delivering a verified response.",
                "Duplicate payment caused by gateway/network retry.",
                "Unauthorized charge exceeding your configured monthly spending cap.",
            ],
            non_refundable_cases=[
                "Completed verified readings delivered with cited rules and chart data.",
                "Dissatisfaction because a classical text does not promise a desired outcome.",
            ],
            turnaround_business_days=5,
            support_contact="support@nakshatra-mvp.example",
        )

    @application.get("/v1/billing/quote", response_model=PriceQuoteResponse)
    def get_price_quote(
        user_id: UUID,
        deps: BackendContainer = Depends(container_dependency),
    ) -> PriceQuoteResponse:
        cap = deps.billing.get_cap_status(user_id)
        remaining = max(0, cap.monthly_cap_paise - cap.current_month_spend_paise)
        return PriceQuoteResponse(
            action="cited_qa_question",
            price_inr=QA_SINGLE_QUESTION_PRICE_PAISE // 100,
            price_paise=QA_SINGLE_QUESTION_PRICE_PAISE,
            monthly_cap_paise=cap.monthly_cap_paise,
            remaining_cap_paise=remaining,
            cap_would_be_exceeded=(QA_SINGLE_QUESTION_PRICE_PAISE > remaining),
        )

    @application.put("/v1/billing/spending-cap", response_model=SpendingCapStatusResponse)
    def update_spending_cap(
        payload: SpendingCapUpdateRequest,
        deps: BackendContainer = Depends(container_dependency),
    ) -> SpendingCapStatusResponse:
        return deps.billing.set_monthly_cap(
            payload.user_id,
            payload.monthly_cap_inr * 100,
        )

    @application.post("/v1/charts/compute", response_model=ChartComputeResponse)
    def compute_chart(
        payload: ChartComputeRequest,
        deps: BackendContainer = Depends(container_dependency),
    ) -> ChartComputeResponse:
        if payload.latitude is None or payload.longitude is None or payload.iana_timezone is None:
            loc = deps.geocoder.resolve_place(payload.place_name)
            lat, lon, tz_name = loc.latitude, loc.longitude, loc.iana_timezone
        else:
            lat, lon, tz_name = payload.latitude, payload.longitude, payload.iana_timezone

        time_guard = resolve_birth_datetime_to_utc(
            payload.birth_date,
            payload.birth_time,
            tz_name,
            birth_time_known=payload.birth_time_known,
        )

        config = EphemerisConfig(
            node_mode=payload.node_mode,
            house_system=payload.house_system,
            dasha_year_days=payload.dasha_year_days,
        )
        engine = deps.ephemeris or SwissEphemerisEngine()
        raw = engine.compute_chart(
            time_guard.birth_utc,
            lat,
            lon,
            birth_time_known=time_guard.birth_time_known,
            config=config,
        )

        grahas_out: dict[str, GrahaSummarySchema] = {}
        for name, gp in raw.grahas.items():
            nak = compute_nakshatra_pada(gp.longitude_deg)
            d9 = compute_navamsha_d9(gp.longitude_deg) if time_guard.allow_lagna_and_houses else None
            d10 = compute_dashamsha_d10(gp.longitude_deg) if time_guard.allow_lagna_and_houses else None
            drishti = (
                compute_drishti(name, gp.house_number)
                if (time_guard.allow_lagna_and_houses and gp.house_number is not None)
                else []
            )
            grahas_out[name] = GrahaSummarySchema(
                name=name,
                longitude_deg=round(gp.longitude_deg, 6),
                sign_name=gp.sign_name,
                sign_degree=round(gp.sign_degree, 6),
                nakshatra=nak.name,
                nakshatra_lord=nak.lord,
                pada=nak.pada,
                d9_sign=d9.sign_name if d9 else None,
                d10_sign=d10.sign_name if d10 else None,
                house_number=gp.house_number if time_guard.allow_lagna_and_houses else None,
                is_retrograde=gp.is_retrograde,
                drishti_houses=drishti,
            )

        dashas: list[dict[str, Any]] = []
        if time_guard.allow_lagna_and_houses and "Chandra" in raw.grahas:
            for dp in compute_vimshottari_dasha(
                raw.grahas["Chandra"].longitude_deg,
                time_guard.birth_utc,
                year_days=config.dasha_year_days,
            ):
                dashas.append(
                    {
                        "lord": dp.lord,
                        "years": dp.years,
                        "start_utc": dp.start_utc.isoformat(),
                        "end_utc": dp.end_utc.isoformat(),
                    }
                )

        yogas = [asdict(y) for y in detect_yogas(raw)] if time_guard.allow_lagna_and_houses else []
        warnings = list(raw.warnings)
        if time_guard.guard_notice:
            warnings.append(time_guard.guard_notice)

        canonical_hash = hashlib.sha256(
            json.dumps(
                {
                    "birth_utc": time_guard.birth_utc.isoformat(),
                    "lat": round(lat, 6),
                    "lon": round(lon, 6),
                    "config": config.to_dict(),
                    "birth_time_known": time_guard.birth_time_known,
                },
                sort_keys=True,
            ).encode("utf-8")
        ).hexdigest()

        response = ChartComputeResponse(
            chart_id=uuid4(),
            chart_hash=canonical_hash,
            birth_utc=time_guard.birth_utc,
            iana_timezone=tz_name,
            birth_time_known=time_guard.birth_time_known,
            is_partial_unknown_time=not time_guard.birth_time_known,
            reading_scope=time_guard.reading_scope,  # type: ignore[arg-type]
            ephemeris_config=EphemerisConfigSchema(**config.to_dict()),
            ascendant_sign=raw.ascendant.sign_name if raw.ascendant else None,
            ascendant_degree=round(raw.ascendant.sign_degree, 6) if raw.ascendant else None,
            grahas=grahas_out,
            vimshottari_dashas=dashas,
            yogas=yogas,
            warnings=warnings,
        )
        deps.charts.save_chart(payload.user_id, response)
        return response

    @application.post("/v1/qa/ask", response_model=CitedQAResponse)
    def ask_cited_qa(
        payload: CitedQARequest,
        deps: BackendContainer = Depends(container_dependency),
    ) -> CitedQAResponse:
        request_id = str(uuid4())
        now_utc = datetime.now(timezone.utc)

        # 1. Pre-generation safety guardrail (no charge if blocked/signposted).
        guard_decision = guardrail.evaluate_input(payload.question)
        cap_status = deps.billing.get_cap_status(payload.user_id)
        remaining_cap = max(0, cap_status.monthly_cap_paise - cap_status.current_month_spend_paise)

        if guard_decision.action != GuardrailAction.ALLOW:
            deps.audit.record(
                AuditLogEntry(
                    request_id=request_id,
                    user_id=payload.user_id,
                    chart_id=payload.chart_id,
                    action_type="qa_guardrail_intercept",
                    guardrail_action=guard_decision.action.value,
                    charge_paise=0,
                    timestamp_utc=now_utc,
                )
            )
            return CitedQAResponse(
                request_id=request_id,
                chart_id=payload.chart_id,
                answer_text=guard_decision.user_message or "Request cannot be answered.",
                confidence_label="Partial or disputed evidence",
                consistency_check=HistoryConsistencyResult(status="first_turn", checked_prior_turns=0),
                verifier_passed=True,
                guardrail_action=guard_decision.action.value,
                tele_manas_signpost=guard_decision.tele_manas_signpost,
                price_charged_paise=0,
                remaining_cap_paise=remaining_cap,
                framing_notice=BOOK_FRAMING_RULE,
            )

        # 2. Price-first confirmation + spending-cap guard.
        if payload.confirm_price_paise < QA_SINGLE_QUESTION_PRICE_PAISE:
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail=f"Upfront price confirmation required: {QA_SINGLE_QUESTION_PRICE_PAISE} paise.",
            )
        if QA_SINGLE_QUESTION_PRICE_PAISE > remaining_cap:
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail="Monthly spending cap reached. Increase cap or wait for next billing period.",
            )

        chart_json = deps.charts.get_chart(payload.chart_id)
        if chart_json is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chart not found.")

        # 3. Astrologer-approved rule retrieval only.
        approved_rules = [
            r for r in deps.rules.find_approved_rules(payload.area, payload.question)
            if r.astrologer_approved
        ]
        if not approved_rules:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="No astrologer-approved rules matched this query yet (astrologer sign-off required).",
            )

        # 4. Saved history consistency check + escalation hook.
        prior_turns = deps.history.list_chart_history(payload.chart_id)
        rule_ids = [r.rule_id for r in approved_rules]
        consistency = check_saved_history_consistency(prior_turns, payload.question, rule_ids)
        escalation = default_escalation_policy(
            payload.question,
            approved_rules,
            has_prior_history_conflict=(consistency.status == "flagged_conflict"),
        )

        # 5. Grounded prompt + single hosted LLM call + post-generation verifier.
        system_prompt, user_prompt = build_grounded_prompt(
            payload.question,
            chart_json,
            approved_rules,
            prior_qa_summary=[
                {"question": t.get("question", ""), "answer": t.get("answer_text", "")[:240]}
                for t in prior_turns[-3:]
            ],
        )
        llm_resp = deps.llm_client.generate(
            LLMRequest(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                model_tier=escalation.tier,
                metadata={"request_id": request_id, "area": payload.area},
            )
        )
        framed_text = guardrail.apply_book_framing(llm_resp.text, approved_rules[0].book)
        ver_result = verifier.verify(framed_text, chart_json, approved_rules)

        if not ver_result.passed:
            deps.audit.record(
                AuditLogEntry(
                    request_id=request_id,
                    user_id=payload.user_id,
                    chart_id=payload.chart_id,
                    action_type="qa_verifier_rejected",
                    rule_ids_used=rule_ids,
                    model_vendor=llm_resp.vendor,
                    model_tier=llm_resp.model_tier.value,
                    verifier_passed=False,
                    guardrail_action=guard_decision.action.value,
                    charge_paise=0,
                    timestamp_utc=now_utc,
                )
            )
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Generated explanation failed chart/verse verification; no charge applied.",
            )

        updated_cap = deps.billing.reserve_and_charge(payload.user_id, QA_SINGLE_QUESTION_PRICE_PAISE)
        deps.history.append_turn(
            payload.user_id,
            payload.chart_id,
            payload.question,
            framed_text,
            rule_ids,
            True,
            consistency.status,
        )
        deps.audit.record(
            AuditLogEntry(
                request_id=request_id,
                user_id=payload.user_id,
                chart_id=payload.chart_id,
                action_type="qa_completed",
                rule_ids_used=rule_ids,
                model_vendor=llm_resp.vendor,
                model_tier=llm_resp.model_tier.value,
                verifier_passed=True,
                guardrail_action=guard_decision.action.value,
                charge_paise=QA_SINGLE_QUESTION_PRICE_PAISE,
                timestamp_utc=now_utc,
            )
        )

        confidence = (
            "Partial or disputed evidence"
            if any(r.disagreement_note or r.evidence_grade == "Disputed" for r in approved_rules)
            else (
                "Multiple classical texts agree"
                if len({r.book for r in approved_rules}) > 1
                else "Classical text match (single rule)"
            )
        )

        return CitedQAResponse(
            request_id=request_id,
            chart_id=payload.chart_id,
            answer_text=framed_text,
            citations=[
                CitedRuleSummary(
                    rule_id=r.rule_id,
                    book=r.book,
                    edition=r.edition,
                    verse=r.verse,
                    evidence_grade=r.evidence_grade,
                    exception_note=r.exception_note,
                    disagreement_note=r.disagreement_note,
                )
                for r in approved_rules
            ],
            confidence_label=confidence,  # type: ignore[arg-type]
            consistency_check=consistency,
            verifier_passed=True,
            guardrail_action=guard_decision.action.value,
            tele_manas_signpost=None,
            price_charged_paise=QA_SINGLE_QUESTION_PRICE_PAISE,
            remaining_cap_paise=max(
                0, updated_cap.monthly_cap_paise - updated_cap.current_month_spend_paise
            ),
            framing_notice=BOOK_FRAMING_RULE,
        )

    @application.post("/v1/privacy/consent")
    def record_dpdp_consent(
        payload: DPDPConsentRequest,
        deps: BackendContainer = Depends(container_dependency),
    ) -> dict[str, Any]:
        return deps.privacy.record_consent(payload)

    @application.post("/v1/privacy/deletion-requests")
    def request_dpdp_deletion(
        payload: DPDPDeletionRequestSchema,
        deps: BackendContainer = Depends(container_dependency),
    ) -> dict[str, Any]:
        return deps.privacy.request_deletion(payload)

    return application


app = create_app()
