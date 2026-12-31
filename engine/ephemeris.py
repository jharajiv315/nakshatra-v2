"""Swiss Ephemeris wrapper interface and per-thread ayanamsha context manager.

Proposed MVP blueprint only. Calls ``pyswisseph3`` (imported as ``swisseph``)
when installed, and isolates global C-library sidereal state with a re-entrant
lock around every calculation.
"""

from __future__ import annotations

from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import datetime, timezone
import threading
from typing import Iterator, Literal, Protocol

from engine.config import DEFAULT_EPHEMERIS_CONFIG, EphemerisConfig

_SWE_STATE_LOCK = threading.RLock()

SIGN_NAMES: tuple[str, ...] = (
    "Mesha",
    "Vrishabha",
    "Mithuna",
    "Karka",
    "Simha",
    "Kanya",
    "Tula",
    "Vrishchika",
    "Dhanu",
    "Makara",
    "Kumbha",
    "Meena",
)

SIGN_ENGLISH: tuple[str, ...] = (
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
)


class EphemerisDependencyError(RuntimeError):
    """Raised when ``pyswisseph3`` is required at runtime but not installed."""


@dataclass(frozen=True, slots=True)
class GrahaPosition:
    """Sidereal ecliptic position of one Vedic Graha."""

    name: str
    longitude_deg: float
    latitude_deg: float
    speed_deg_per_day: float
    sign_index: int  # 0..11 (0 = Mesha/Aries)
    sign_name: str
    sign_degree: float  # 0.0 <= deg < 30.0
    is_retrograde: bool
    house_number: int | None = None  # None when birth time is unknown


@dataclass(frozen=True, slots=True)
class AscendantInfo:
    """Computed Lagna (Ascendant) and house cusps when birth time is known."""

    longitude_deg: float
    sign_index: int
    sign_name: str
    sign_degree: float
    house_system: Literal["whole_sign", "sripati"]
    house_cusps_deg: tuple[float, ...]


@dataclass(frozen=True, slots=True)
class RawChartCalculation:
    """Deterministic astronomical output passed to custom rules & AI explainer."""

    birth_utc: datetime
    latitude: float
    longitude: float
    config: EphemerisConfig
    grahas: dict[str, GrahaPosition]
    ascendant: AscendantInfo | None
    is_partial_unknown_time: bool = False
    warnings: tuple[str, ...] = field(default_factory=tuple)


class EphemerisProvider(Protocol):
    """Protocol for swappable ephemeris backends (Swiss Ephemeris or test stub)."""

    def compute_chart(
        self,
        birth_utc: datetime,
        latitude: float,
        longitude: float,
        *,
        birth_time_known: bool = True,
        config: EphemerisConfig = DEFAULT_EPHEMERIS_CONFIG,
    ) -> RawChartCalculation:
        """Compute sidereal Graha positions and optional Lagna/house cusps."""
        ...


def _import_swisseph():
    try:
        import swisseph as swe  # type: ignore[import-not-found]
    except ImportError as exc:  # pragma: no cover - blueprint environment fallback
        raise EphemerisDependencyError(
            "pyswisseph3 ('swisseph') is not installed. Install pinned version "
            "and ensure Swiss Ephemeris licensing ADR-001 is resolved before launch."
        ) from exc
    return swe


@contextmanager
def sidereal_context(config: EphemerisConfig) -> Iterator[object]:
    """Acquire ``_SWE_STATE_LOCK`` and configure Swiss Ephemeris sidereal mode.

    Because Swiss Ephemeris keeps global C state for ayanamsha and ephemeris
    file paths, this context manager serializes state mutations across threads
    and explicitly reapplies the pinned ``EphemerisConfig`` on every entry.
    """
    config.validate()
    swe = _import_swisseph()
    with _SWE_STATE_LOCK:
        if config.ephemeris_path:
            swe.set_ephe_path(config.ephemeris_path)
        if config.ayanamsha == "LAHIRI":
            swe.set_sid_mode(swe.SIDM_LAHIRI, 0.0, 0.0)
        yield swe


def _normalize_deg(deg: float) -> float:
    return deg % 360.0


def _sign_fields(longitude_deg: float) -> tuple[int, str, float]:
    norm = _normalize_deg(longitude_deg)
    sign_idx = int(norm // 30.0) % 12
    return sign_idx, SIGN_NAMES[sign_idx], norm % 30.0


def _whole_sign_house(graha_sign_idx: int, lagna_sign_idx: int) -> int:
    return ((graha_sign_idx - lagna_sign_idx) % 12) + 1


def _julian_day_ut(swe: object, dt_utc: datetime) -> float:
    utc = dt_utc.astimezone(timezone.utc)
    hour_decimal = (
        utc.hour
        + utc.minute / 60.0
        + (utc.second + utc.microsecond / 1_000_000.0) / 3600.0
    )
    return float(swe.julday(utc.year, utc.month, utc.day, hour_decimal))  # type: ignore[attr-defined]


class SwissEphemerisEngine:
    """Reference ``EphemerisProvider`` backed by ``pyswisseph3``."""

    def compute_chart(
        self,
        birth_utc: datetime,
        latitude: float,
        longitude: float,
        *,
        birth_time_known: bool = True,
        config: EphemerisConfig = DEFAULT_EPHEMERIS_CONFIG,
    ) -> RawChartCalculation:
        if birth_utc.tzinfo is None:
            raise ValueError("birth_utc must be timezone-aware UTC datetime.")

        with sidereal_context(config) as swe:
            jd_ut = _julian_day_ut(swe, birth_utc)
            flags = int(swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED)  # type: ignore[attr-defined]

            node_id = (
                swe.TRUE_NODE  # type: ignore[attr-defined]
                if config.node_mode == "true"
                else swe.MEAN_NODE  # type: ignore[attr-defined]
            )
            body_map: dict[str, int] = {
                "Surya": swe.SUN,  # type: ignore[attr-defined]
                "Chandra": swe.MOON,  # type: ignore[attr-defined]
                "Mangala": swe.MARS,  # type: ignore[attr-defined]
                "Budha": swe.MERCURY,  # type: ignore[attr-defined]
                "Guru": swe.JUPITER,  # type: ignore[attr-defined]
                "Shukra": swe.VENUS,  # type: ignore[attr-defined]
                "Shani": swe.SATURN,  # type: ignore[attr-defined]
                "Rahu": node_id,
            }

            ascendant: AscendantInfo | None = None
            warnings: list[str] = []

            if birth_time_known:
                # Whole-sign uses Ascendant sign; Sripati uses Porphyry-style midpoints
                # derived from Placidus/Porphyry cusps ('O' in Swiss Ephemeris).
                hsys = b"W" if config.house_system == "whole_sign" else b"O"
                cusps, ascmc = swe.houses_ex(jd_ut, latitude, longitude, hsys, flags)  # type: ignore[attr-defined]
                asc_lon = _normalize_deg(float(ascmc[0]))
                asc_sign_idx, asc_sign_name, asc_sign_deg = _sign_fields(asc_lon)
                ascendant = AscendantInfo(
                    longitude_deg=asc_lon,
                    sign_index=asc_sign_idx,
                    sign_name=asc_sign_name,
                    sign_degree=asc_sign_deg,
                    house_system=config.house_system,
                    house_cusps_deg=tuple(_normalize_deg(float(c)) for c in cusps[:12]),
                )
            else:
                warnings.append(
                    "Birth time unknown: Lagna and house cusps omitted; returning "
                    "partial Chandra/date planetary positions only."
                )

            grahas: dict[str, GrahaPosition] = {}
            for name, body_id in body_map.items():
                xx, _retflags = swe.calc_ut(jd_ut, body_id, flags)  # type: ignore[attr-defined]
                lon = _normalize_deg(float(xx[0]))
                lat = float(xx[1])
                speed = float(xx[3])
                sign_idx, sign_name, sign_deg = _sign_fields(lon)
                house_num = (
                    _whole_sign_house(sign_idx, ascendant.sign_index)
                    if ascendant is not None
                    else None
                )
                grahas[name] = GrahaPosition(
                    name=name,
                    longitude_deg=lon,
                    latitude_deg=lat,
                    speed_deg_per_day=speed,
                    sign_index=sign_idx,
                    sign_name=sign_name,
                    sign_degree=sign_deg,
                    is_retrograde=(speed < 0.0 and name != "Rahu"),
                    house_number=house_num,
                )

            # Ketu is always 180 degrees opposite Rahu.
            rahu = grahas["Rahu"]
            ketu_lon = _normalize_deg(rahu.longitude_deg + 180.0)
            ketu_sign_idx, ketu_sign_name, ketu_sign_deg = _sign_fields(ketu_lon)
            ketu_house = (
                _whole_sign_house(ketu_sign_idx, ascendant.sign_index)
                if ascendant is not None
                else None
            )
            grahas["Ketu"] = GrahaPosition(
                name="Ketu",
                longitude_deg=ketu_lon,
                latitude_deg=-rahu.latitude_deg,
                speed_deg_per_day=rahu.speed_deg_per_day,
                sign_index=ketu_sign_idx,
                sign_name=ketu_sign_name,
                sign_degree=ketu_sign_deg,
                is_retrograde=True,
                house_number=ketu_house,
            )

            return RawChartCalculation(
                birth_utc=birth_utc.astimezone(timezone.utc),
                latitude=latitude,
                longitude=longitude,
                config=config,
                grahas=grahas,
                ascendant=ascendant,
                is_partial_unknown_time=not birth_time_known,
                warnings=tuple(warnings),
            )
