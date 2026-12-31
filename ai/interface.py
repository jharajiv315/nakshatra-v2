"""Vendor-swappable hosted LLM client protocol (no LangChain / LlamaIndex).

Uses a small, fast hosted model by default (``ModelTier.SMALL``) and provides
an explicit escalation hook (``default_escalation_policy``) when a query needs
multi-rule synthesis across conflicting classical texts or bilingual nuance.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
import json
from typing import Any, Protocol


class ModelTier(str, Enum):
    """Hosted model size tier — always default to SMALL for cost and latency."""

    SMALL = "small"
    ESCALATED = "escalated"


@dataclass(frozen=True, slots=True)
class ApprovedRuleContext:
    """Minimal approved rule payload passed to the explainer LLM."""

    rule_id: str
    area: str
    book: str
    edition: str
    verse: str
    if_condition: str
    then_effect: str
    evidence_grade: str
    astrologer_approved: bool
    exception_note: str | None = None
    disagreement_note: str | None = None


@dataclass(frozen=True, slots=True)
class EscalationDecision:
    """Result of evaluating whether a query should escalate past SMALL tier."""

    tier: ModelTier
    reason: str


@dataclass(frozen=True, slots=True)
class LLMRequest:
    """Normalized request sent to any hosted LLM vendor adapter."""

    system_prompt: str
    user_prompt: str
    model_tier: ModelTier = ModelTier.SMALL
    temperature: float = 0.2
    max_tokens: int = 700
    metadata: dict[str, str] = field(default_factory=dict)


@dataclass(frozen=True, slots=True)
class LLMResponse:
    """Normalized response returned by a vendor adapter."""

    text: str
    vendor: str
    model_name: str
    model_tier: ModelTier
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: float = 0.0


class LLMClient(Protocol):
    """Single vendor-swappable hosted LLM client interface."""

    def generate(self, request: LLMRequest) -> LLMResponse:
        """Execute a single grounded completion without agent/tool-chain bloat."""
        ...


def default_escalation_policy(
    question: str,
    matched_rules: list[ApprovedRuleContext],
    has_prior_history_conflict: bool = False,
) -> EscalationDecision:
    """Keep SMALL model by default; escalate only for clear synthesis complexity."""
    if has_prior_history_conflict:
        return EscalationDecision(
            tier=ModelTier.ESCALATED,
            reason="Prior Q&A history consistency check flagged potential contradiction.",
        )

    has_disagreement = any(bool(r.disagreement_note) for r in matched_rules)
    if has_disagreement or len(matched_rules) >= 4:
        return EscalationDecision(
            tier=ModelTier.ESCALATED,
            reason="Multiple approved rules or classical text disagreement requires careful synthesis.",
        )

    if len(question) > 400:
        return EscalationDecision(
            tier=ModelTier.ESCALATED,
            reason="Long multi-part user question routed to escalated tier.",
        )

    return EscalationDecision(
        tier=ModelTier.SMALL,
        reason="Default small-model path for straightforward single-chart explanation.",
    )


def build_grounded_prompt(
    question: str,
    chart_json: dict[str, Any],
    approved_rules: list[ApprovedRuleContext],
    prior_qa_summary: list[dict[str, str]] | None = None,
) -> tuple[str, str]:
    """Construct strict grounded system + user prompts from computed data only."""
    unapproved = [r.rule_id for r in approved_rules if not r.astrologer_approved]
    if unapproved:
        raise ValueError(
            f"Refusing to prompt with non-approved rules: {unapproved!r}"
        )

    system_prompt = (
        "You are Nakshatra's Vedic astrology explainer. Follow these strict rules:\n"
        "1. NEVER compute or modify planetary positions, signs, houses, or dashas.\n"
        "2. ONLY reference planets, signs, houses, dates, and verses explicitly present "
        "in the Computed Chart JSON and Approved Rules below.\n"
        "3. Frame every classical interpretation using 'According to <Book> (<Verse>)' "
        "and note exceptions or limitations honestly.\n"
        "4. Express agreement or strength in words (e.g., 'supported by multiple rules'), "
        "NEVER as percentage chances or guarantees.\n"
        "5. If birth_time_known is false, NEVER state a Lagna (Ascendant) or house number.\n"
        "6. Never give medical diagnoses, death/longevity predictions, or financial guarantees."
    )

    rules_payload = [
        {
            "rule_id": r.rule_id,
            "book": r.book,
            "edition": r.edition,
            "verse": r.verse,
            "if": r.if_condition,
            "then": r.then_effect,
            "evidence_grade": r.evidence_grade,
            "exception": r.exception_note,
            "disagreement": r.disagreement_note,
        }
        for r in approved_rules
    ]

    user_payload = {
        "question": question,
        "computed_chart": chart_json,
        "approved_rules": rules_payload,
        "prior_qa_summary": prior_qa_summary or [],
    }
    user_prompt = json.dumps(user_payload, ensure_ascii=False, indent=2)
    return system_prompt, user_prompt
