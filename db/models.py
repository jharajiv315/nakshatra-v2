"""SQLAlchemy 2.0 ORM models mirroring ``db/schema.sql``.

Proposed MVP blueprint only. Includes a clean fallback type for ``Vector``
when ``pgvector`` is not installed in a lightweight dev/lint environment.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
import uuid

from sqlalchemy import (
    ARRAY,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.types import UserDefinedType

try:
    from pgvector.sqlalchemy import Vector  # type: ignore[import-not-found]
except ImportError:  # pragma: no cover - allows static checks without pgvector installed

    class Vector(UserDefinedType):  # type: ignore[no-redef]
        """Minimal pgvector VECTOR(n) SQLAlchemy type placeholder."""

        def __init__(self, dim: int) -> None:
            self.dim = dim

        def get_col_spec(self, **kw: Any) -> str:
            return f"VECTOR({self.dim})"


class Base(DeclarativeBase):
    """Declarative base for Nakshatra MVP models."""


class UserAccount(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    external_auth_id: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    preferred_language: Mapped[str] = mapped_column(String(16), nullable=False, default="en")
    is_adult_confirmed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class DPDPConsent(Base):
    __tablename__ = "dpdp_consents"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    purpose: Mapped[str] = mapped_column(Text, nullable=False)
    granted: Mapped[bool] = mapped_column(Boolean, nullable=False)
    policy_version: Mapped[str] = mapped_column(Text, nullable=False)
    granted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    withdrawn_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class DPDPDeletionRequest(Base):
    __tablename__ = "dpdp_deletion_requests"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"))
    reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending")
    requested_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class ChartRecord(Base):
    __tablename__ = "charts"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    birth_utc: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    iana_timezone: Mapped[str] = mapped_column(Text, nullable=False)
    birth_time_known: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    is_partial: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    ephemeris_config: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    chart_payload: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    chart_hash: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ApprovedRule(Base):
    """Classical rule record gated by ``astrologer_approved`` boolean."""

    __tablename__ = "approved_rules"
    __table_args__ = (
        CheckConstraint(
            "(astrologer_approved = false) OR (approved_by IS NOT NULL AND approved_at IS NOT NULL)",
            name="chk_approved_metadata",
        ),
    )

    id: Mapped[str] = mapped_column(Text, primary_key=True)
    area: Mapped[str] = mapped_column(String(32), nullable=False)
    book: Mapped[str] = mapped_column(Text, nullable=False)
    edition: Mapped[str] = mapped_column(Text, nullable=False)
    verse: Mapped[str] = mapped_column(Text, nullable=False)
    if_condition: Mapped[str] = mapped_column(Text, nullable=False)
    then_effect: Mapped[str] = mapped_column(Text, nullable=False)
    result_category: Mapped[str] = mapped_column(String(16), nullable=False)
    use_in_app: Mapped[str] = mapped_column(String(16), nullable=False)
    evidence_grade: Mapped[str] = mapped_column(String(32), nullable=False)
    exception_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    disagreement_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    astrologer_approved: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    approved_by: Mapped[str | None] = mapped_column(Text, nullable=True)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    embedding: Mapped[Any | None] = mapped_column(Vector(1536), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class QAHistoryEntry(Base):
    __tablename__ = "qa_history"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    chart_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("charts.id", ondelete="CASCADE"))
    question: Mapped[str] = mapped_column(Text, nullable=False)
    answer_text: Mapped[str] = mapped_column(Text, nullable=False)
    cited_rule_ids: Mapped[list[str]] = mapped_column(ARRAY(Text), nullable=False, default=list)
    confidence_label: Mapped[str] = mapped_column(Text, nullable=False)
    consistency_status: Mapped[str] = mapped_column(String(32), nullable=False)
    verifier_passed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class SpendingCap(Base):
    __tablename__ = "spending_caps"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    monthly_cap_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    current_month_spend_paise: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    period_yyyymm: Mapped[str] = mapped_column(String(7), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    request_id: Mapped[str] = mapped_column(Text, nullable=False)
    user_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    chart_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("charts.id", ondelete="SET NULL"), nullable=True)
    action_type: Mapped[str] = mapped_column(Text, nullable=False)
    rule_ids_used: Mapped[list[str]] = mapped_column(ARRAY(Text), nullable=False, default=list)
    model_vendor: Mapped[str | None] = mapped_column(Text, nullable=True)
    model_tier: Mapped[str | None] = mapped_column(Text, nullable=True)
    verifier_passed: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    guardrail_action: Mapped[str | None] = mapped_column(Text, nullable=True)
    charge_paise: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    metadata_json: Mapped[dict[str, Any]] = mapped_column("metadata", JSONB, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
