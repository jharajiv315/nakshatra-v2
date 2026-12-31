"""Custom Vedic calculation helpers not directly provided by Swiss Ephemeris.

Pure-Python reference implementations for:
- Nakshatra (27-fold) and Pada (1..4)
- D9 Navamsha and D10 Dashamsha divisional positions
- Vimshottari Mahadasha sequence (120-year cycle, configurable 365.25 / 360 yr)
- Ashtakoota Guna Milan (8-koota compatibility score out of 36)
- Classical Yogas (e.g. Gajakesari per BPHS main definition)
- Parashari Graha Drishti (aspects)

All outputs are strictly deterministic and auditable against golden charts.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta

from engine.ephemeris import RawChartCalculation, SIGN_NAMES

NAKSHATRAS: tuple[tuple[str, str], ...] = (
    ("Ashwini", "Ketu"),
    ("Bharani", "Shukra"),
    ("Krittika", "Surya"),
    ("Rohini", "Chandra"),
    ("Mrigashira", "Mangala"),
    ("Ardra", "Rahu"),
    ("Punarvasu", "Guru"),
    ("Pushya", "Shani"),
    ("Ashlesha", "Budha"),
    ("Magha", "Ketu"),
    ("Purva Phalguni", "Shukra"),
    ("Uttara Phalguni", "Surya"),
    ("Hasta", "Chandra"),
    ("Chitra", "Mangala"),
    ("Swati", "Rahu"),
    ("Vishakha", "Guru"),
    ("Anuradha", "Shani"),
    ("Jyeshtha", "Budha"),
    ("Mula", "Ketu"),
    ("Purva Ashadha", "Shukra"),
    ("Uttara Ashadha", "Surya"),
    ("Shravana", "Chandra"),
    ("Dhanishta", "Mangala"),
    ("Shatabhisha", "Rahu"),
    ("Purva Bhadrapada", "Guru"),
    ("Uttara Bhadrapada", "Shani"),
    ("Revati", "Budha"),
)

VIMSHOTTARI_ORDER: tuple[tuple[str, int], ...] = (
    ("Ketu", 7),
    ("Shukra", 20),
    ("Surya", 6),
    ("Chandra", 10),
    ("Mangala", 7),
    ("Rahu", 18),
    ("Guru", 16),
    ("Shani", 19),
    ("Budha", 17),
)

_NAKSHATRA_SPAN_DEG = 360.0 / 27.0  # 13°20'
_PADA_SPAN_DEG = _NAKSHATRA_SPAN_DEG / 4.0  # 3°20'

# Sign lords by sign index 0..11 (Mesha .. Meena)
_SIGN_LORDS: tuple[str, ...] = (
    "Mangala",
    "Shukra",
    "Budha",
    "Chandra",
    "Surya",
    "Budha",
    "Shukra",
    "Mangala",
    "Guru",
    "Shani",
    "Shani",
    "Guru",
)

# Classical Gana per nakshatra index 0..26 (Deva, Manushya, Rakshasa)
_NAKSHATRA_GANA: tuple[str, ...] = (
    "Deva", "Manushya", "Rakshasa", "Manushya", "Deva", "Manushya",
    "Deva", "Deva", "Rakshasa", "Rakshasa", "Manushya", "Manushya",
    "Deva", "Rakshasa", "Deva", "Rakshasa", "Deva", "Rakshasa",
    "Rakshasa", "Manushya", "Manushya", "Deva", "Rakshasa", "Rakshasa",
    "Manushya", "Manushya", "Deva",
)

# Classical Nadi per nakshatra index 0..26 (Adi, Madhya, Antya)
_NAKSHATRA_NADI: tuple[str, ...] = (
    "Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
    "Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
    "Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
    "Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
    "Adi", "Madhya", "Antya",
)


@dataclass(frozen=True, slots=True)
class NakshatraPada:
    """Nakshatra and pada derived from sidereal ecliptic longitude."""

    index: int  # 1..27
    name: str
    lord: str
    pada: int  # 1..4
    fraction_elapsed: float  # 0.0 <= f < 1.0


@dataclass(frozen=True, slots=True)
class DivisionalPosition:
    """Position in a Varga divisional chart (D9 Navamsha / D10 Dashamsha)."""

    varga: str  # "D9" | "D10"
    sign_index: int  # 0..11
    sign_name: str
    division_number: int  # 1..9 or 1..10


@dataclass(frozen=True, slots=True)
class DashaPeriod:
    """Vimshottari Mahadasha period bounded by UTC timestamps."""

    lord: str
    years: float
    start_utc: datetime
    end_utc: datetime


@dataclass(frozen=True, slots=True)
class AshtakootaResult:
    """Ashtakoota Guna Milan compatibility summary (max 36 points)."""

    total_points: float
    max_points: float
    koota_breakdown: dict[str, float]
    notes: tuple[str, ...]


@dataclass(frozen=True, slots=True)
class YogaMatch:
    """Detected classical yoga tied to a named source book definition."""

    name: str
    present: bool
    source_book: str
    summary: str


def compute_nakshatra_pada(longitude_deg: float) -> NakshatraPada:
    """Compute 1-indexed Nakshatra (1..27), lord, and Pada (1..4)."""
    lon = longitude_deg % 360.0
    nak_idx = int(lon // _NAKSHATRA_SPAN_DEG) % 27
    offset_in_nak = lon - (nak_idx * _NAKSHATRA_SPAN_DEG)
    pada = min(4, int(offset_in_nak // _PADA_SPAN_DEG) + 1)
    name, lord = NAKSHATRAS[nak_idx]
    return NakshatraPada(
        index=nak_idx + 1,
        name=name,
        lord=lord,
        pada=pada,
        fraction_elapsed=offset_in_nak / _NAKSHATRA_SPAN_DEG,
    )


def compute_navamsha_d9(longitude_deg: float) -> DivisionalPosition:
    """Compute D9 Navamsha sign using standard Parashari 3°20' divisions."""
    lon = longitude_deg % 360.0
    total_navamshas = int(lon // _PADA_SPAN_DEG)
    d9_sign_idx = total_navamshas % 12
    in_rashi_div = int((lon % 30.0) // _PADA_SPAN_DEG) + 1
    return DivisionalPosition(
        varga="D9",
        sign_index=d9_sign_idx,
        sign_name=SIGN_NAMES[d9_sign_idx],
        division_number=min(9, in_rashi_div),
    )


def compute_dashamsha_d10(longitude_deg: float) -> DivisionalPosition:
    """Compute D10 Dashamsha sign (odd signs start from self; even from 9th)."""
    lon = longitude_deg % 360.0
    rashi_idx = int(lon // 30.0) % 12
    part_idx = min(9, int((lon % 30.0) // 3.0))  # 0..9 (3° each)
    is_odd_sign = (rashi_idx % 2) == 0  # 0=Mesha (1st, odd)
    start_idx = rashi_idx if is_odd_sign else (rashi_idx + 8) % 12
    d10_sign_idx = (start_idx + part_idx) % 12
    return DivisionalPosition(
        varga="D10",
        sign_index=d10_sign_idx,
        sign_name=SIGN_NAMES[d10_sign_idx],
        division_number=part_idx + 1,
    )


def compute_vimshottari_dasha(
    moon_longitude_deg: float,
    birth_utc: datetime,
    *,
    year_days: float = 365.25,
) -> list[DashaPeriod]:
    """Compute the full 120-year Vimshottari Mahadasha sequence from birth.

    Uses the pinned ``year_days`` (365.25 or 360.0) stored in ``EphemerisConfig``.
    """
    nak = compute_nakshatra_pada(moon_longitude_deg)
    start_lord = nak.lord
    order_names = [lord for lord, _ in VIMSHOTTARI_ORDER]
    start_pos = order_names.index(start_lord)

    periods: list[DashaPeriod] = []
    cursor = birth_utc
    remaining_fraction = 1.0 - nak.fraction_elapsed

    for offset in range(len(VIMSHOTTARI_ORDER)):
        lord, full_years = VIMSHOTTARI_ORDER[(start_pos + offset) % len(VIMSHOTTARI_ORDER)]
        years = full_years * remaining_fraction if offset == 0 else float(full_years)
        end_dt = cursor + timedelta(days=years * year_days)
        periods.append(
            DashaPeriod(
                lord=lord,
                years=round(years, 6),
                start_utc=cursor,
                end_utc=end_dt,
            )
        )
        cursor = end_dt
    return periods


def _graha_friendship_score(lord_a: str, lord_b: str) -> float:
    """Simplified Graha Maitri reference lookup (max 5.0)."""
    if lord_a == lord_b:
        return 5.0
    friends: dict[str, set[str]] = {
        "Surya": {"Chandra", "Mangala", "Guru"},
        "Chandra": {"Surya", "Budha"},
        "Mangala": {"Surya", "Chandra", "Guru"},
        "Budha": {"Surya", "Shukra"},
        "Guru": {"Surya", "Chandra", "Mangala"},
        "Shukra": {"Budha", "Shani"},
        "Shani": {"Budha", "Shukra"},
    }
    a_likes_b = lord_b in friends.get(lord_a, set())
    b_likes_a = lord_a in friends.get(lord_b, set())
    if a_likes_b and b_likes_a:
        return 5.0
    if a_likes_b or b_likes_a:
        return 3.0
    return 1.0


def compute_ashtakoota(
    bride_moon_deg: float,
    groom_moon_deg: float,
) -> AshtakootaResult:
    """Reference Ashtakoota Guna Milan calculator (36-point contract).

    Returns explicit per-koota scores; full classical exception rules (Nadi
    cancellation, Bhakoot cancellation) must be evaluated alongside approved
    rule records rather than collapsed into a single pass/fail label.
    """
    b_nak = compute_nakshatra_pada(bride_moon_deg)
    g_nak = compute_nakshatra_pada(groom_moon_deg)
    b_sign = int((bride_moon_deg % 360.0) // 30.0) % 12
    g_sign = int((groom_moon_deg % 360.0) // 30.0) % 12

    # Sign Varna rank (Brahmin=4, Kshatriya=3, Vaishya=2, Shudra=1 by water/fire/earth/air)
    varna_by_element = {3: 4, 7: 4, 11: 4, 0: 3, 4: 3, 8: 3, 1: 2, 5: 2, 9: 2}
    b_varna = varna_by_element.get(b_sign, 1)
    g_varna = varna_by_element.get(g_sign, 1)
    varna_pts = 1.0 if g_varna >= b_varna else 0.0

    # Vashya (reference same-sign / trine partial match; full table in rules)
    vashya_pts = 2.0 if b_sign == g_sign else 1.0

    # Tara (count from bride to groom and vice versa mod 9)
    tara_bg = ((g_nak.index - b_nak.index) % 27) % 9 + 1
    tara_gb = ((b_nak.index - g_nak.index) % 27) % 9 + 1
    inauspicious_taras = {3, 5, 7}
    if tara_bg not in inauspicious_taras and tara_gb not in inauspicious_taras:
        tara_pts = 3.0
    elif tara_bg not in inauspicious_taras or tara_gb not in inauspicious_taras:
        tara_pts = 1.5
    else:
        tara_pts = 0.0

    # Yoni (reference exact nakshatra match vs neutral)
    yoni_pts = 4.0 if b_nak.index == g_nak.index else 2.0

    # Graha Maitri
    maitri_pts = _graha_friendship_score(_SIGN_LORDS[b_sign], _SIGN_LORDS[g_sign])

    # Gana
    b_gana = _NAKSHATRA_GANA[b_nak.index - 1]
    g_gana = _NAKSHATRA_GANA[g_nak.index - 1]
    if b_gana == g_gana:
        gana_pts = 6.0
    elif {b_gana, g_gana} == {"Deva", "Manushya"}:
        gana_pts = 5.0 if g_gana == "Deva" else 6.0
    else:
        gana_pts = 0.0

    # Bhakoot (6/8, 2/12, 5/9 adverse pairs -> 0, else 7)
    rel_bg = ((g_sign - b_sign) % 12) + 1
    bhakoot_pts = 0.0 if rel_bg in {2, 5, 6, 8, 9, 12} else 7.0

    # Nadi
    b_nadi = _NAKSHATRA_NADI[b_nak.index - 1]
    g_nadi = _NAKSHATRA_NADI[g_nak.index - 1]
    nadi_pts = 0.0 if b_nadi == g_nadi else 8.0

    breakdown = {
        "Varna": varna_pts,
        "Vashya": vashya_pts,
        "Tara": tara_pts,
        "Yoni": yoni_pts,
        "Graha Maitri": maitri_pts,
        "Gana": gana_pts,
        "Bhakoot": bhakoot_pts,
        "Nadi": nadi_pts,
    }
    return AshtakootaResult(
        total_points=sum(breakdown.values()),
        max_points=36.0,
        koota_breakdown=breakdown,
        notes=(
            "Reference Ashtakoota calculation; classical cancellations (e.g. same "
            "rashi lord for Bhakoot/Nadi) must be checked via approved rules.",
        ),
    )


def compute_drishti(graha: str, house_number: int) -> list[int]:
    """Return 1-indexed houses aspected by ``graha`` under Parashari rules."""
    if not 1 <= house_number <= 12:
        raise ValueError(f"house_number must be 1..12, got {house_number}")

    offsets = [7]
    if graha == "Mangala":
        offsets = [4, 7, 8]
    elif graha in ("Guru", "Rahu", "Ketu"):
        offsets = [5, 7, 9]
    elif graha == "Shani":
        offsets = [3, 7, 10]

    return sorted(((house_number - 1 + off - 1) % 12) + 1 for off in offsets)


def detect_yogas(chart: RawChartCalculation) -> list[YogaMatch]:
    """Detect classical yogas strictly using BPHS main definitions.

    Per RESEARCH-NOTES.md (Books-disagree sheet): Gajakesari follows the BPHS
    main definition (Guru in a Kendra — 1st, 4th, 7th, 10th — from Chandra).
    """
    chandra = chart.grahas.get("Chandra")
    guru = chart.grahas.get("Guru")
    if chandra is None or guru is None:
        return []

    rel_from_chandra = ((guru.sign_index - chandra.sign_index) % 12) + 1
    gajakesari_present = rel_from_chandra in {1, 4, 7, 10}
    return [
        YogaMatch(
            name="Gajakesari Yoga",
            present=gajakesari_present,
            source_book="BPHS (main definition)",
            summary=(
                f"Guru is in house {rel_from_chandra} from Chandra "
                f"({'Kendra' if gajakesari_present else 'non-Kendra'})."
            ),
        )
    ]
