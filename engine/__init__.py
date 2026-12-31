"""Proposed MVP Vedic astrology calculation engine package.

IMPORTANT: This package is part of the proposed MVP backend blueprint and is
separate from the static Next.js frontend demo in ``web/``.

Architecture rule (Calculate -> Match -> Combine -> Explain):
All astronomical longitudes, divisional charts, dashas, yogas, and drishti
are computed deterministically here. Hosted LLMs must never perform chart math.
"""

from engine.config import EphemerisConfig, DEFAULT_EPHEMERIS_CONFIG
from engine.custom import (
    AshtakootaResult,
    DashaPeriod,
    DivisionalPosition,
    NakshatraPada,
    YogaMatch,
    compute_ashtakoota,
    compute_dashamsha_d10,
    compute_drishti,
    compute_nakshatra_pada,
    compute_navamsha_d9,
    compute_vimshottari_dasha,
    detect_yogas,
)
from engine.ephemeris import (
    AscendantInfo,
    EphemerisProvider,
    GrahaPosition,
    RawChartCalculation,
    SwissEphemerisEngine,
    sidereal_context,
)
from engine.geocoding import (
    LocationResolution,
    PartialTimeGuardResult,
    resolve_birth_datetime_to_utc,
)

__all__ = [
    "AscendantInfo",
    "AshtakootaResult",
    "DEFAULT_EPHEMERIS_CONFIG",
    "DashaPeriod",
    "DivisionalPosition",
    "EphemerisConfig",
    "EphemerisProvider",
    "GrahaPosition",
    "LocationResolution",
    "NakshatraPada",
    "PartialTimeGuardResult",
    "RawChartCalculation",
    "SwissEphemerisEngine",
    "YogaMatch",
    "compute_ashtakoota",
    "compute_dashamsha_d10",
    "compute_drishti",
    "compute_nakshatra_pada",
    "compute_navamsha_d9",
    "compute_vimshottari_dasha",
    "detect_yogas",
    "resolve_birth_datetime_to_utc",
    "sidereal_context",
]
