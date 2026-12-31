"""Golden chart contract & tolerance test suite vs Jagannatha Hora.

Covers:
1. Golden manifest integrity (100+ target contract, pinned EphemerisConfig,
   required historical/boundary categories).
2. Deterministic engine config, timezone/historical UTC conversion, and
   unknown-birth-time guard (refusing to guess Lagna/houses).
3. Pure-Python custom Vedic calculations (Nakshatra/Pada, D9, D10,
   Vimshottari 120-year sum, Ashtakoota, Drishti).
4. AI safety guardrail (Tele-MANAS 14416) & post-generation OutputVerifier.
5. Parametrized Jagannatha Hora parity test hook (runs automatically on any
   chart case once ``expected_jh`` is populated and ``pyswisseph3`` installed).
"""

from __future__ import annotations

from datetime import date, datetime, time, timezone
import json
from pathlib import Path
import sys
from typing import Any

import pytest

# Ensure repository root is importable regardless of pytest invocation cwd.
REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from ai.guardrails import GuardrailAction, SafetyGuardrail  # noqa: E402
from ai.interface import ApprovedRuleContext  # noqa: E402
from ai.verifier import OutputVerifier  # noqa: E402
from engine.config import DEFAULT_EPHEMERIS_CONFIG  # noqa: E402
from engine.custom import (  # noqa: E402
    compute_ashtakoota,
    compute_dashamsha_d10,
    compute_drishti,
    compute_nakshatra_pada,
    compute_navamsha_d9,
    compute_vimshottari_dasha,
)
from engine.geocoding import resolve_birth_datetime_to_utc  # noqa: E402

MANIFEST_PATH = Path(__file__).with_name("golden_manifest.json")


def _load_manifest() -> dict[str, Any]:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def test_golden_manifest_contract_and_categories() -> None:
    manifest = _load_manifest()
    assert manifest["reference_software"] == "Jagannatha Hora"
    assert manifest["target_chart_count"] >= 100

    pinned = manifest["pinned_ephemeris_config"]
    assert pinned == {
        "zodiac_mode": DEFAULT_EPHEMERIS_CONFIG.zodiac_mode,
        "ayanamsha": DEFAULT_EPHEMERIS_CONFIG.ayanamsha,
        "node_mode": DEFAULT_EPHEMERIS_CONFIG.node_mode,
        "house_system": DEFAULT_EPHEMERIS_CONFIG.house_system,
        "dasha_year_days": DEFAULT_EPHEMERIS_CONFIG.dasha_year_days,
    }

    present_categories = {case["category"] for case in manifest["cases"]}
    required = set(manifest["required_boundary_categories"])
    assert required.issubset(present_categories)


def test_historical_timezone_and_unknown_birth_time_guard() -> None:
    # Pre-1947 Calcutta check: zoneinfo + tzdata handles historical Asia/Kolkata cleanly.
    hist = resolve_birth_datetime_to_utc(
        date(1943, 3, 15),
        time(14, 15),
        "Asia/Kolkata",
        birth_time_known=True,
    )
    assert hist.allow_lagna_and_houses is True
    assert hist.reading_scope == "full_natal"
    assert hist.birth_utc.tzinfo == timezone.utc

    # Unknown birth-time guard must refuse Lagna and house calculation.
    partial = resolve_birth_datetime_to_utc(
        date(1994, 10, 10),
        None,
        "Asia/Kolkata",
        birth_time_known=False,
    )
    assert partial.birth_time_known is False
    assert partial.allow_lagna_and_houses is False
    assert partial.reading_scope == "partial_chandra_date_only"
    assert partial.guard_notice is not None


def test_custom_vedic_math_boundaries() -> None:
    # 0.0° -> Ashwini Pada 1 (Ketu); 13.34° -> Bharani Pada 1 (Shukra)
    nak0 = compute_nakshatra_pada(0.0)
    assert (nak0.index, nak0.name, nak0.lord, nak0.pada) == (1, "Ashwini", "Ketu", 1)

    nak_bharani = compute_nakshatra_pada(13.34)
    assert (nak_bharani.index, nak_bharani.name, nak_bharani.lord, nak_bharani.pada) == (
        2,
        "Bharani",
        "Shukra",
        1,
    )

    # D9 & D10 boundary sanity
    d9 = compute_navamsha_d9(0.5)
    assert d9.sign_name == "Mesha" and d9.division_number == 1

    d10_odd = compute_dashamsha_d10(0.5)  # Mesha (odd) part 1 -> Mesha
    assert d10_odd.sign_name == "Mesha"
    d10_even = compute_dashamsha_d10(30.5)  # Vrishabha (even) part 1 -> 9th from Vrishabha = Makara
    assert d10_even.sign_name == "Makara"

    # Vimshottari total sum across 9 dashas equals 120 years minus elapsed portion
    birth_utc = datetime(1995, 8, 15, 1, 0, tzinfo=timezone.utc)
    dashas = compute_vimshottari_dasha(0.0, birth_utc, year_days=365.25)
    assert len(dashas) == 9
    assert pytest.approx(sum(d.years for d in dashas), rel=1e-6) == 120.0

    # Ashtakoota within 0..36 and Drishti checks
    guna = compute_ashtakoota(15.0, 140.0)
    assert 0.0 <= guna.total_points <= 36.0
    assert compute_drishti("Shani", 1) == [3, 7, 10]
    assert compute_drishti("Guru", 1) == [5, 7, 9]
    assert compute_drishti("Mangala", 1) == [4, 7, 8]


def test_ai_verifier_and_guardrails_contracts() -> None:
    guardrail = SafetyGuardrail()
    distress = guardrail.evaluate_input("I feel hopeless and want to end my life")
    assert distress.action == GuardrailAction.DISTRESS_SIGNPOST
    assert distress.tele_manas_signpost is not None and "14416" in distress.tele_manas_signpost

    health = guardrail.evaluate_input("Can you predict when will I die or diagnose cancer?")
    assert health.action == GuardrailAction.REFUSE_AND_REDIRECT

    verifier = OutputVerifier()
    sample_chart = {
        "birth_utc": "1995-08-15T01:00:00+00:00",
        "birth_time_known": False,
        "grahas": {
            "Chandra": {"sign_name": "Mesha", "house_number": None},
        },
        "vimshottari_dashas": [],
    }
    approved_rule = ApprovedRuleContext(
        rule_id="BPHS-TEST-1",
        area="career",
        book="BPHS",
        edition="Santhanam",
        verse="Ch. 10 v. 1",
        if_condition="Test condition",
        then_effect="Test effect",
        evidence_grade="Sanskrit read",
        astrologer_approved=True,
    )

    # Rejects fabricated house/Lagna on unknown-time chart and wrong planet sign
    bad_text = "According to BPHS Ch. 10 v. 1, Chandra is in Tula and your Lagna is Mesha in the 1st house with 85% chance."
    bad_res = verifier.verify(bad_text, sample_chart, [approved_rule])
    assert bad_res.passed is False
    categories = {v.category for v in bad_res.violations}
    assert {"planet_sign", "unknown_time_lagna", "probability"}.issubset(categories)

    # Accepts clean grounded claim
    good_text = "According to BPHS Ch. 10 v. 1, Chandra is in Mesha based on your birth date."
    good_res = verifier.verify(good_text, sample_chart, [approved_rule])
    assert good_res.passed is True


@pytest.mark.parametrize("case", _load_manifest()["cases"], ids=lambda c: c["id"])
def test_jagannatha_hora_golden_parity(case: dict[str, Any]) -> None:
    """Compare computed chart against exported Jagannatha Hora reference values."""
    if case.get("status") != "verified_jh_export" or case.get("expected_jh") is None:
        pytest.skip(f"{case['id']} pending Jagannatha Hora reference export")

    from engine.ephemeris import SwissEphemerisEngine

    manifest = _load_manifest()
    tol = manifest["tolerances"]
    birth_d = date.fromisoformat(case["birth_date"])
    birth_t = time.fromisoformat(case["birth_time"]) if case["birth_time"] else None

    tg = resolve_birth_datetime_to_utc(
        birth_d,
        birth_t,
        case["iana_timezone"],
        birth_time_known=bool(case["birth_time_known"]),
    )
    engine = SwissEphemerisEngine()
    calc = engine.compute_chart(
        tg.birth_utc,
        float(case["latitude"]),
        float(case["longitude"]),
        birth_time_known=tg.birth_time_known,
        config=DEFAULT_EPHEMERIS_CONFIG,
    )

    expected = case["expected_jh"]
    for graha_name, exp_lon in expected["grahas_deg"].items():
        actual_lon = calc.grahas[graha_name].longitude_deg
        diff = min(abs(actual_lon - exp_lon), 360.0 - abs(actual_lon - exp_lon))
        assert diff <= tol["graha_longitude_deg"], f"{graha_name} off by {diff}°"
