"""Proposed MVP PostgreSQL + pgvector + SQLAlchemy persistence layer.

Blueprint only — see ``db/schema.sql`` for full PostgreSQL DDL including
DPDP Act consent/deletion tables, JSONB chart storage, pgvector approved
rules gated by ``astrologer_approved``, and append-only ``audit_logs``.
"""

from db.models import (
    ApprovedRule,
    AuditLog,
    Base,
    ChartRecord,
    DPDPConsent,
    DPDPDeletionRequest,
    QAHistoryEntry,
    SpendingCap,
    UserAccount,
)

__all__ = [
    "ApprovedRule",
    "AuditLog",
    "Base",
    "ChartRecord",
    "DPDPConsent",
    "DPDPDeletionRequest",
    "QAHistoryEntry",
    "SpendingCap",
    "UserAccount",
]
