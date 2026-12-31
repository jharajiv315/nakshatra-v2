"""Pydantic v2 request, response, policy, and audit-log schemas."""

from __future__ import annotations

from datetime import date, datetime, time
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class EphemerisConfigSchema(BaseModel):
    """Pinned calculation defaults persisted with every chart."""

    model_config = ConfigDict(frozen=True)

    zodiac_mode: Literal["sidereal"] = "sidereal"
    ayanamsha: Literal["LAHIRI"] = "LAHIRI"
    node_mode: Literal["true", "mean"] = "true"
    house_system: Literal["whole_sign", "sripati"] = "whole_sign"
    dasha_year_days: Literal[365.25, 360.0] = 365.25
    swisseph_package: str = "pyswisseph3"
    swisseph_version_pin: str = "2.10.03"


class ChartComputeRequest(BaseModel):
    """Input payload for deterministic Vedic natal chart computation."""

    model_config = ConfigDict(extra="forbid")

    user_id: UUID
    birth_date: date
    birth_time: time | None = None
    birth_time_known: bool = True
    place_name: str = Field(..., min_length=2, max_length=200)
    latitude: float | None = Field(default=None, ge=-90.0, le=90.0)
    longitude: float | None = Field(default=None, ge=-180.0, le=180.0)
    iana_timezone: str | None = None
    node_mode: Literal["true", "mean"] = "true"
    house_system: Literal["whole_sign", "sripati"] = "whole_sign"
    dasha_year_days: Literal[365.25, 360.0] = 365.25


class GrahaSummarySchema(BaseModel):
    name: str
    longitude_deg: float
    sign_name: str
    sign_degree: float
    nakshatra: str
    nakshatra_lord: str
    pada: int
    d9_sign: str | None = None
    d10_sign: str | None = None
    house_number: int | None = None
    is_retrograde: bool
    drishti_houses: list[int] = Field(default_factory=list)


class ChartComputeResponse(BaseModel):
    """Deterministic chart JSON; partial when ``birth_time_known`` is False."""

    chart_id: UUID
    chart_hash: str
    birth_utc: datetime
    iana_timezone: str
    birth_time_known: bool
    is_partial_unknown_time: bool
    reading_scope: Literal["full_natal", "partial_chandra_date_only"]
    ephemeris_config: EphemerisConfigSchema
    ascendant_sign: str | None = None
    ascendant_degree: float | None = None
    grahas: dict[str, GrahaSummarySchema]
    vimshottari_dashas: list[dict[str, Any]] = Field(default_factory=list)
    yogas: list[dict[str, Any]] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    blueprint_notice: str = (
        "Proposed MVP backend contract; computed values require Swiss Ephemeris "
        "licensing clearance and Jagannatha Hora golden-set sign-off."
    )


class CitedRuleSummary(BaseModel):
    rule_id: str
    book: str
    edition: str
    verse: str
    evidence_grade: str
    exception_note: str | None = None
    disagreement_note: str | None = None


class PriceQuoteResponse(BaseModel):
    """Upfront price-first transparency before any paid Q&A charge."""

    action: str
    price_inr: int
    price_paise: int
    gst_included: bool = True
    monthly_cap_paise: int
    remaining_cap_paise: int
    cap_would_be_exceeded: bool
    no_per_minute_billing: bool = True


class SpendingCapUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    user_id: UUID
    monthly_cap_inr: int = Field(..., ge=0, le=20_000)


class SpendingCapStatusResponse(BaseModel):
    user_id: UUID
    monthly_cap_paise: int
    current_month_spend_paise: int
    remaining_cap_paise: int
    period_yyyymm: str


class CitedQARequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    user_id: UUID
    chart_id: UUID
    area: Literal["marriage", "career", "money"]
    question: str = Field(..., min_length=4, max_length=1000)
    confirm_price_paise: int = Field(..., ge=0)


class HistoryConsistencyResult(BaseModel):
    status: Literal["first_turn", "consistent", "flagged_conflict"]
    checked_prior_turns: int
    notes: str | None = None


class CitedQAResponse(BaseModel):
    request_id: str
    chart_id: UUID
    answer_text: str
    citations: list[CitedRuleSummary] = Field(default_factory=list)
    confidence_label: Literal[
        "Classical text match (single rule)",
        "Multiple classical texts agree",
        "Partial or disputed evidence",
    ]
    consistency_check: HistoryConsistencyResult
    verifier_passed: bool
    guardrail_action: str
    tele_manas_signpost: str | None = None
    price_charged_paise: int = 0
    remaining_cap_paise: int
    framing_notice: str


class RefundPolicyResponse(BaseModel):
    """Single plain refund policy endpoint (never contradictory across pages)."""

    policy_version: str
    title: str
    summary_plain_language: str
    full_refund_cases: list[str]
    non_refundable_cases: list[str]
    turnaround_business_days: int
    support_contact: str


class DPDPConsentRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    user_id: UUID
    purpose: Literal["chart_storage", "qa_history_consistency", "analytics"]
    granted: bool
    policy_version: str = "2026-12-31"


class DPDPDeletionRequestSchema(BaseModel):
    model_config = ConfigDict(extra="forbid")

    user_id: UUID
    reason: str | None = Field(default=None, max_length=500)


class AuditLogEntry(BaseModel):
    """Structured compliance & verifier audit log model."""

    request_id: str
    user_id: UUID | None = None
    chart_id: UUID | None = None
    action_type: str
    rule_ids_used: list[str] = Field(default_factory=list)
    model_vendor: str | None = None
    model_tier: str | None = None
    verifier_passed: bool | None = None
    guardrail_action: str | None = None
    charge_paise: int = 0
    timestamp_utc: datetime
