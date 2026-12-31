"""Proposed MVP AI orchestration layer (vendor-swappable, no LangChain/LlamaIndex).

Architecture rules:
1. Single hosted LLM client protocol; small model by default with explicit
   escalation hook for multi-rule synthesis or ambiguity.
2. AI only explains deterministically computed chart JSON + astrologer-approved
   rules; it never calculates planetary positions or invents verses.
3. Every response passes through ``guardrails.py`` and ``verifier.py``.
"""

from ai.guardrails import (
    BOOK_FRAMING_RULE,
    TELE_MANAS_HELPLINE,
    GuardrailAction,
    GuardrailDecision,
    SafetyGuardrail,
)
from ai.interface import (
    ApprovedRuleContext,
    EscalationDecision,
    LLMClient,
    LLMRequest,
    LLMResponse,
    ModelTier,
    build_grounded_prompt,
    default_escalation_policy,
)
from ai.verifier import OutputVerifier, VerificationResult, VerificationViolation

__all__ = [
    "ApprovedRuleContext",
    "BOOK_FRAMING_RULE",
    "EscalationDecision",
    "GuardrailAction",
    "GuardrailDecision",
    "LLMClient",
    "LLMRequest",
    "LLMResponse",
    "ModelTier",
    "OutputVerifier",
    "SafetyGuardrail",
    "TELE_MANAS_HELPLINE",
    "VerificationResult",
    "VerificationViolation",
    "build_grounded_prompt",
    "default_escalation_policy",
]
