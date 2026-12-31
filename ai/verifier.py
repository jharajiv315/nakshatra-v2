"""Post-generation verifier checking LLM claims against chart JSON & rules.

Every generated explanation MUST pass ``OutputVerifier.verify(...)`` before it
is returned to a user. Any unverified planet/sign/house placement, unknown
date/year, unapproved or hallucinated verse citation, percentage probability
claim, or guessed Lagna on an unknown-birth-time chart causes rejection.
"""

from __future__ import annotations

from dataclasses import dataclass, field
import re
from typing import Any

from ai.interface import ApprovedRuleContext

# Canonical mapping from English/variant names to canonical Sanskrit Graha names
_PLANET_ALIASES: dict[str, str] = {
    "sun": "Surya",
    "surya": "Surya",
    "moon": "Chandra",
    "chandra": "Chandra",
    "mars": "Mangala",
    "mangal": "Mangala",
    "mangala": "Mangala",
    "mercury": "Budha",
    "budha": "Budha",
    "jupiter": "Guru",
    "guru": "Guru",
    "brihaspati": "Guru",
    "venus": "Shukra",
    "shukra": "Shukra",
    "saturn": "Shani",
    "shani": "Shani",
    "rahu": "Rahu",
    "ketu": "Ketu",
}

_SIGN_ALIASES: dict[str, str] = {
    "aries": "Mesha",
    "mesha": "Mesha",
    "taurus": "Vrishabha",
    "vrishabha": "Vrishabha",
    "gemini": "Mithuna",
    "mithuna": "Mithuna",
    "cancer": "Karka",
    "karka": "Karka",
    "leo": "Simha",
    "simha": "Simha",
    "virgo": "Kanya",
    "kanya": "Kanya",
    "libra": "Tula",
    "tula": "Tula",
    "scorpio": "Vrishchika",
    "vrishchika": "Vrishchika",
    "sagittarius": "Dhanu",
    "dhanu": "Dhanu",
    "capricorn": "Makara",
    "makara": "Makara",
    "aquarius": "Kumbha",
    "kumbha": "Kumbha",
    "pisces": "Meena",
    "meena": "Meena",
}

_HOUSE_PATTERN = re.compile(
    r"\b(?:house\s+(\d{1,2})|(\d{1,2})(?:st|nd|rd|th)\s+(?:house|bhava))\b",
    re.IGNORECASE,
)
_PLANET_IN_SIGN_PATTERN = re.compile(
    r"\b(" + "|".join(_PLANET_ALIASES.keys()) + r")\s+(?:is\s+)?in\s+("
    + "|".join(_SIGN_ALIASES.keys()) + r")\b",
    re.IGNORECASE,
)
_PLANET_IN_HOUSE_PATTERN = re.compile(
    r"\b(" + "|".join(_PLANET_ALIASES.keys()) + r")\s+(?:is\s+)?in\s+(?:the\s+)?(?:house\s+(\d{1,2})|(\d{1,2})(?:st|nd|rd|th)\s+(?:house|bhava))\b",
    re.IGNORECASE,
)
_YEAR_PATTERN = re.compile(r"\b((?:19|20)\d{2})\b")
_VERSE_PATTERN = re.compile(
    r"\b(BPHS|Brihat\s+Jataka|Phaladeepika|Saravali|Sarvartha\s+Chintamani|Laghu\s+Parashari)\s*(?:ch\.?|chapter|verse|v\.?)?\s*(\d+(?:\.\d+)?)\b",
    re.IGNORECASE,
)
_PERCENT_CHANCE_PATTERN = re.compile(
    r"\b\d{1,3}\s*%\s*(?:chance|probability|likelihood|certainty|accurate|accuracy)\b",
    re.IGNORECASE,
)


@dataclass(frozen=True, slots=True)
class VerificationViolation:
    """Single factual or policy mismatch caught by ``OutputVerifier``."""

    category: str  # "planet_sign" | "planet_house" | "unknown_time_lagna" | "date" | "verse" | "probability"
    detail: str


@dataclass(frozen=True, slots=True)
class VerificationResult:
    """Outcome of post-generation verification."""

    passed: bool
    violations: tuple[VerificationViolation, ...] = field(default_factory=tuple)
    checked_claims: int = 0


class OutputVerifier:
    """Checks generated LLM text against computed chart JSON & approved rules."""

    def verify(
        self,
        generated_text: str,
        chart_json: dict[str, Any],
        approved_rules: list[ApprovedRuleContext],
    ) -> VerificationResult:
        violations: list[VerificationViolation] = []
        checked_claims = 0

        grahas: dict[str, Any] = chart_json.get("grahas", {})
        birth_time_known = bool(chart_json.get("birth_time_known", True))

        # 0. Gate: all cited rules must actually be astrologer-approved.
        approved_rule_map = {
            r.rule_id: r for r in approved_rules if r.astrologer_approved
        }
        if len(approved_rule_map) != len(approved_rules):
            violations.append(
                VerificationViolation(
                    category="verse",
                    detail="One or more supplied rules lack astrologer_approved=True.",
                )
            )

        # 1. Unknown birth-time guard: never allow Lagna / house claims.
        if not birth_time_known:
            if re.search(r"\b(?:lagna|ascendant)\b", generated_text, re.IGNORECASE):
                if "unknown" not in generated_text.lower() and "omitted" not in generated_text.lower():
                    violations.append(
                        VerificationViolation(
                            category="unknown_time_lagna",
                            detail="Mentioned Lagna/Ascendant when birth_time_known is False.",
                        )
                    )
            for match in _HOUSE_PATTERN.finditer(generated_text):
                checked_claims += 1
                violations.append(
                    VerificationViolation(
                        category="unknown_time_lagna",
                        detail=f"Claimed house {match.group(1) or match.group(2)} without known birth time.",
                    )
                )

        # 2. Check explicit "<Planet> in <Sign>" statements against computed chart.
        for match in _PLANET_IN_SIGN_PATTERN.finditer(generated_text):
            checked_claims += 1
            planet = _PLANET_ALIASES[match.group(1).lower()]
            claimed_sign = _SIGN_ALIASES[match.group(2).lower()]
            actual_sign = (grahas.get(planet) or {}).get("sign_name")
            if actual_sign is None:
                violations.append(
                    VerificationViolation(
                        category="planet_sign",
                        detail=f"Planet {planet} not present in computed chart JSON.",
                    )
                )
            elif actual_sign != claimed_sign:
                violations.append(
                    VerificationViolation(
                        category="planet_sign",
                        detail=f"Claimed {planet} in {claimed_sign}, but chart has {actual_sign}.",
                    )
                )

        # 3. Check explicit "<Planet> in <N>th house" statements.
        for match in _PLANET_IN_HOUSE_PATTERN.finditer(generated_text):
            checked_claims += 1
            planet = _PLANET_ALIASES[match.group(1).lower()]
            claimed_house = int(match.group(2) or match.group(3))
            actual_house = (grahas.get(planet) or {}).get("house_number")
            if actual_house is None or int(actual_house) != claimed_house:
                violations.append(
                    VerificationViolation(
                        category="planet_house",
                        detail=(
                            f"Claimed {planet} in house {claimed_house}, "
                            f"but chart has {actual_house}."
                        ),
                    )
                )

        # 4. Check mentioned years against birth date, dasha periods, and chart metadata.
        allowed_years = self._collect_allowed_years(chart_json)
        if allowed_years:
            for year_str in _YEAR_PATTERN.findall(generated_text):
                checked_claims += 1
                if year_str not in allowed_years:
                    violations.append(
                        VerificationViolation(
                            category="date",
                            detail=f"Year {year_str} not grounded in birth/dasha chart JSON.",
                        )
                    )

        # 5. Check explicit book+chapter/verse citations against approved rules.
        allowed_citations = {
            (r.book.lower().strip(), r.verse.lower().strip())
            for r in approved_rule_map.values()
        }
        for match in _VERSE_PATTERN.finditer(generated_text):
            checked_claims += 1
            book_norm = re.sub(r"\s+", " ", match.group(1).lower().strip())
            num_norm = match.group(2).strip()
            matched = any(
                book_norm in b and num_norm in v
                for b, v in allowed_citations
            )
            if not matched:
                violations.append(
                    VerificationViolation(
                        category="verse",
                        detail=f"Unverified verse reference '{match.group(0)}' not in approved rules.",
                    )
                )

        # 6. Reject percentage-probability claims ("never % chance").
        if _PERCENT_CHANCE_PATTERN.search(generated_text):
            checked_claims += 1
            violations.append(
                VerificationViolation(
                    category="probability",
                    detail="Percentage probability/certainty claim violates qualitative agreement rule.",
                )
            )

        return VerificationResult(
            passed=(len(violations) == 0),
            violations=tuple(violations),
            checked_claims=checked_claims,
        )

    @staticmethod
    def _collect_allowed_years(chart_json: dict[str, Any]) -> set[str]:
        years: set[str] = set()
        birth_utc = str(chart_json.get("birth_utc", ""))
        years.update(_YEAR_PATTERN.findall(birth_utc))
        for dasha in chart_json.get("vimshottari_dashas", []):
            years.update(_YEAR_PATTERN.findall(str(dasha.get("start_utc", ""))))
            years.update(_YEAR_PATTERN.findall(str(dasha.get("end_utc", ""))))
        return years
