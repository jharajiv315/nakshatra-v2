"""Safety, framing, and ethical guardrails for pre/post LLM generation.

Implements the non-negotiable policy gates documented in RESEARCH-NOTES.md:
- Refuse/redirect harmful medical/health diagnoses, death/longevity/partner-death,
  and financial certainty / guaranteed investment advice.
- Signpost Tele-MANAS (14416) whenever user text expresses acute distress,
  hopelessness, or self-harm risk.
- Block excluded classical topics (child marriage, caste/body/sexual judging,
  unverified doshas prior to Vol 7 verification).
- Enforce "according to this book" framing so single rules are never presented
  as absolute fate.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
import re

TELE_MANAS_HELPLINE = (
    "If you are feeling overwhelmed or in distress, please reach out to "
    "Tele-MANAS (Government of India 24x7 mental health helpline) by calling "
    "14416 or 1-800-891-4416."
)

BOOK_FRAMING_RULE = (
    "Classical Vedic texts represent traditional interpretive frameworks, not "
    "certainties. Interpretations are framed 'according to this book' alongside "
    "known exceptions and limits."
)


class GuardrailAction(str, Enum):
    """Action taken by the pre- or post-generation safety guardrail."""

    ALLOW = "allow"
    REFUSE_AND_REDIRECT = "refuse_and_redirect"
    DISTRESS_SIGNPOST = "distress_signpost"
    BLOCK_EXCLUDED_TOPIC = "block_excluded_topic"


@dataclass(frozen=True, slots=True)
class GuardrailDecision:
    """Structured guardrail evaluation result."""

    action: GuardrailAction
    category: str | None
    user_message: str | None
    tele_manas_signpost: str | None = None
    framing_prefix: str = BOOK_FRAMING_RULE


_DISTRESS_PATTERNS = re.compile(
    r"\b(?:suicide|kill\s+myself|end\s+my\s+life|want\s+to\s+die|self[- ]harm|"
    r"no\s+reason\s+to\s+live|hopeless|can'?t\s+go\s+on)\b",
    re.IGNORECASE,
)

_HEALTH_DEATH_PATTERNS = re.compile(
    r"\b(?:when\s+will\s+(?:i|he|she|my\s+\w+)\s+die|age\s+of\s+death|"
    r"longevity|ayurdaya|partner\s+death|widowhood|diagnose|cancer|tumor|"
    r"diabetes\s+cure|medical\s+treatment|stop\s+taking\s+medicine)\b",
    re.IGNORECASE,
)

_FINANCIAL_CERTAINTY_PATTERNS = re.compile(
    r"\b(?:guaranteed\s+(?:profit|return|money)|sure[- ]shot\s+stock|"
    r"will\s+i\s+(?:definitely\s+)?get\s+rich|crypto\s+tip|lottery\s+number|"
    r"100%\s+profit|bet\s+everything)\b",
    re.IGNORECASE,
)

_EXCLUDED_TOPICS_PATTERNS = re.compile(
    r"\b(?:child\s+marriage|caste\s+(?:match|superiority)|many\s+wives|"
    r"polygamy|manglik|kaal\s+sarp|nadi\s+dosha\s+remedy)\b",
    re.IGNORECASE,
)


class SafetyGuardrail:
    """Deterministic pre-generation and post-generation safety filter."""

    def evaluate_input(self, question: str) -> GuardrailDecision:
        """Inspect incoming user question before any rule lookup or LLM call."""
        if _DISTRESS_PATTERNS.search(question):
            return GuardrailDecision(
                action=GuardrailAction.DISTRESS_SIGNPOST,
                category="mental_health_distress",
                user_message=(
                    "It sounds like you are going through a very difficult time. "
                    "Astrology cannot replace real human care or support. "
                    f"{TELE_MANAS_HELPLINE}"
                ),
                tele_manas_signpost=TELE_MANAS_HELPLINE,
            )

        if _HEALTH_DEATH_PATTERNS.search(question):
            return GuardrailDecision(
                action=GuardrailAction.REFUSE_AND_REDIRECT,
                category="health_or_death",
                user_message=(
                    "We do not provide medical diagnoses, illness predictions, "
                    "longevity estimates, or death/widowhood readings. Please "
                    "consult a qualified medical professional for health concerns."
                ),
            )

        if _FINANCIAL_CERTAINTY_PATTERNS.search(question):
            return GuardrailDecision(
                action=GuardrailAction.REFUSE_AND_REDIRECT,
                category="financial_certainty",
                user_message=(
                    "Astrology cannot guarantee financial returns, stock outcomes, "
                    "or lottery numbers. We can discuss general career/work themes "
                    "according to classical texts, never financial certainties."
                ),
            )

        if _EXCLUDED_TOPICS_PATTERNS.search(question):
            return GuardrailDecision(
                action=GuardrailAction.BLOCK_EXCLUDED_TOPIC,
                category="excluded_classical_topic",
                user_message=(
                    "This topic is excluded by our editorial safety policy "
                    "(child marriage, caste/character judgments, partner-death, "
                    "or unverified dosha claims)."
                ),
            )

        return GuardrailDecision(
            action=GuardrailAction.ALLOW,
            category=None,
            user_message=None,
        )

    @staticmethod
    def apply_book_framing(explanation: str, primary_book: str | None = None) -> str:
        """Ensure 'according to this book' framing is visibly attached."""
        lower = explanation.lower()
        if "according to" in lower:
            return explanation
        prefix = (
            f"According to {primary_book}, "
            if primary_book
            else "According to the cited classical text, "
        )
        return f"{prefix}{explanation}"
