"""Pinned Swiss Ephemeris defaults, thread-isolation notes, and licensing ADR.

ADR-001: Swiss Ephemeris Licensing (AGPL-3.0 vs Commercial Licence)
------------------------------------------------------------------
- ``pyswisseph3`` wraps the Swiss Ephemeris C library, which is dual-licensed:
  1. GNU AGPL-3.0 (requires releasing full server source code for network SaaS), OR
  2. Swiss Ephemeris Professional Commercial Licence (~CHF 700 for 6 years,
     one-time fee per product/company — verify current Astrodienst pricing).
- DECISION GATE: Do NOT launch a closed-source commercial API in production
  under AGPL. Purchase the CHF 700 / 6-year professional licence (or confirm
  exact legal compliance) BEFORE public launch.

Thread & Context Isolation Note for ``pyswisseph3``
---------------------------------------------------
The underlying Swiss Ephemeris C library stores global mutable state for the
ephemeris path (``swe_set_ephe_path``) and sidereal mode / ayanamsha
(``swe_set_sid_mode``). In multi-threaded ASGI workers (e.g. FastAPI threadpool
or Celery workers), concurrent calls could clobber another request's ayanamsha.
All ephemeris calls MUST enter ``engine.ephemeris.sidereal_context(config)``
(guarded by an ``RLock``) or run inside isolated single-configuration worker
processes.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any, Literal

ZodiacMode = Literal["sidereal"]
AyanamshaMode = Literal["LAHIRI"]
NodeMode = Literal["true", "mean"]
HouseSystemMode = Literal["whole_sign", "sripati"]
DashaYearDays = Literal[365.25, 360.0]


@dataclass(frozen=True, slots=True)
class EphemerisConfig:
    """Immutable calculation settings pinned and persisted with every chart.

    Storing the exact ``EphemerisConfig`` snapshot alongside every chart JSON
    guarantees reproducibility when comparing against Jagannatha Hora golden
    charts or re-evaluating saved history for consistency checks.
    """

    zodiac_mode: ZodiacMode = "sidereal"
    ayanamsha: AyanamshaMode = "LAHIRI"
    node_mode: NodeMode = "true"
    house_system: HouseSystemMode = "whole_sign"
    dasha_year_days: DashaYearDays = 365.25
    swisseph_package: str = "pyswisseph3"
    swisseph_version_pin: str = "2.10.03"
    ephemeris_path: str | None = None

    def validate(self) -> None:
        """Validate pinned configuration invariants."""
        if self.zodiac_mode != "sidereal":
            raise ValueError(f"Unsupported zodiac_mode: {self.zodiac_mode!r}")
        if self.ayanamsha != "LAHIRI":
            raise ValueError(f"Unsupported ayanamsha: {self.ayanamsha!r}")
        if self.node_mode not in ("true", "mean"):
            raise ValueError(f"Invalid node_mode: {self.node_mode!r}")
        if self.house_system not in ("whole_sign", "sripati"):
            raise ValueError(f"Invalid house_system: {self.house_system!r}")
        if self.dasha_year_days not in (365.25, 360.0):
            raise ValueError(f"Invalid dasha_year_days: {self.dasha_year_days!r}")

    def to_dict(self) -> dict[str, Any]:
        """Serialize config for JSONB persistence in ``charts.ephemeris_config``."""
        self.validate()
        return asdict(self)


DEFAULT_EPHEMERIS_CONFIG = EphemerisConfig()
