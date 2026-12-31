"""Geocoding, historical timezone -> UTC conversion, and unknown-birth-time guard.

Production Geocoding Note
-------------------------
Public OpenStreetMap Nominatim enforces a strict 1 request/second rate limit
and forbids heavy/commercial bulk use. For production, resolve places against
a local GeoNames cities table (``cities15000`` / PostgreSQL indexed lookup) or
a paid geocoding API with caching, while keeping ``geopy`` as a clean fallback
for local development.

Timezone Note
-------------
Uses ``timezonefinder`` + Python 3.13 stdlib ``zoneinfo`` backed by ``tzdata``
(required on Windows) so historical offsets such as pre-1947 IST / wartime
offsets are handled through IANA tzdb rules without naive fixed +05:30 offsets.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timezone
from typing import Protocol
from zoneinfo import ZoneInfo


@dataclass(frozen=True, slots=True)
class LocationResolution:
    """Resolved geographic coordinates and IANA timezone name."""

    place_name: str
    latitude: float
    longitude: float
    iana_timezone: str
    source: str  # e.g. "geonames_local", "paid_geocoder", "nominatim_dev"


@dataclass(frozen=True, slots=True)
class PartialTimeGuardResult:
    """Normalized UTC result with explicit unknown-birth-time guard metadata."""

    birth_utc: datetime
    iana_timezone: str
    birth_time_known: bool
    allow_lagna_and_houses: bool
    reading_scope: str  # "full_natal" | "partial_chandra_date_only"
    guard_notice: str | None = None


class GeocoderBackend(Protocol):
    """Protocol for swappable geocoding + timezone lookup backends."""

    def resolve_place(self, place_name: str) -> LocationResolution:
        """Resolve a place name to coordinates and an IANA timezone."""
        ...


class GeopyTimezoneFinderBackend:
    """Development geocoder using ``geopy`` + ``timezonefinder``.

    Do NOT call public Nominatim directly in production request paths (1 req/s
    limit); swap in a GeoNames PostgreSQL lookup or paid geocoder implementing
    ``GeocoderBackend``.
    """

    def __init__(self, user_agent: str = "meloha-mvp-dev/0.1") -> None:
        self._user_agent = user_agent

    def resolve_place(self, place_name: str) -> LocationResolution:
        try:
            from geopy.geocoders import Nominatim  # type: ignore[import-not-found]
            from timezonefinder import TimezoneFinder  # type: ignore[import-not-found]
        except ImportError as exc:
            raise RuntimeError(
                "geopy and timezonefinder are required for GeopyTimezoneFinderBackend."
            ) from exc

        geocoder = Nominatim(user_agent=self._user_agent, timeout=5)
        loc = geocoder.geocode(place_name)
        if loc is None:
            raise ValueError(f"Could not geocode birth place: {place_name!r}")

        tf = TimezoneFinder()
        tz_name = tf.timezone_at(lat=float(loc.latitude), lng=float(loc.longitude))
        if not tz_name:
            raise ValueError(
                f"Could not determine IANA timezone for ({loc.latitude}, {loc.longitude})."
            )

        return LocationResolution(
            place_name=place_name,
            latitude=float(loc.latitude),
            longitude=float(loc.longitude),
            iana_timezone=tz_name,
            source="nominatim_dev",
        )


def resolve_birth_datetime_to_utc(
    birth_date: date,
    birth_time: time | None,
    iana_timezone: str,
    *,
    birth_time_known: bool = True,
) -> PartialTimeGuardResult:
    """Convert local birth date/time to UTC using ``zoneinfo`` + ``tzdata``.

    Unknown Birth-Time Guard:
    When ``birth_time_known`` is False or ``birth_time`` is None, this function
    uses 12:00 local noon strictly as a reference instant to evaluate date-level
    Chandra / slow-planet positions, marks ``allow_lagna_and_houses=False``,
    and refuses to fabricate or guess Lagna / houses / divisional charts.
    """
    tz = ZoneInfo(iana_timezone)

    if not birth_time_known or birth_time is None:
        noon_local = datetime.combine(birth_date, time(12, 0), tzinfo=tz)
        return PartialTimeGuardResult(
            birth_utc=noon_local.astimezone(timezone.utc),
            iana_timezone=iana_timezone,
            birth_time_known=False,
            allow_lagna_and_houses=False,
            reading_scope="partial_chandra_date_only",
            guard_notice=(
                "Birth time is unknown. Returning partial Chandra/date reading only; "
                "Lagna (Ascendant), Bhava houses, D9/D10, and exact dasha balance "
                "cannot be guessed without a verified birth time."
            ),
        )

    naive_local = datetime.combine(birth_date, birth_time)
    if naive_local.tzinfo is not None:
        local_dt = naive_local.astimezone(tz)
    else:
        local_dt = naive_local.replace(tzinfo=tz)

    return PartialTimeGuardResult(
        birth_utc=local_dt.astimezone(timezone.utc),
        iana_timezone=iana_timezone,
        birth_time_known=True,
        allow_lagna_and_houses=True,
        reading_scope="full_natal",
        guard_notice=None,
    )
