# Nakshatra — Explainable Vedic Astrology (Demo + Proposed MVP Blueprint)

> **Status Distinction**
> - `web/` & `rules/`: Static Next.js interactive demo ("Nakshatra") using curated research & illustrative charts.
> - `engine/`, `ai/`, `api/`, `db/`, `tests/golden/`: **Proposed MVP Backend Architecture Blueprint** (not a live deployed production API).

## Monorepo Layout

```text
Meloha/
├── web/                  # Static Next.js demo frontend (Three.js, Framer Motion, GSAP, Lenis)
├── rules/                # Curated Vedic rules, Graha reference data, and sourced market/research JSON
├── engine/               # Proposed MVP deterministic calculation engine (Swiss Ephemeris + pure-Python helpers)
│   ├── config.py         # Pinned EphemerisConfig (Sidereal, Lahiri, node/house/dasha year) + ADR-001 licence gate
│   ├── ephemeris.py      # pyswisseph3 wrapper + RLock sidereal_context() per-thread isolation
│   ├── geocoding.py      # geopy/timezonefinder/zoneinfo+tzdata UTC conversion + unknown birth-time guard
│   └── custom.py         # Nakshatra/Pada, D9, D10, Vimshottari dasha, Ashtakoota, Yogas, Drishti
├── ai/                   # Vendor-swappable hosted LLM layer (no LangChain/LlamaIndex)
│   ├── interface.py      # Thin LLMClient protocol, small-model-by-default + escalation policy
│   ├── verifier.py       # Post-generation claim checker (planets, signs, houses, dates, verses, no % chance)
│   └── guardrails.py     # Health/death/financial-certainty refusal, Tele-MANAS 14416, "according to this book"
├── api/                  # FastAPI + Pydantic v2 blueprint
│   ├── schemas.py        # Request/response, price-first quote, spending cap, refund policy, audit log models
│   └── main.py           # Endpoints for chart compute, cited Q&A with history consistency, billing, DPDP
├── db/                   # PostgreSQL 16 + pgvector schema & SQLAlchemy 2.0 ORM models
│   ├── schema.sql        # charts (JSONB), approved_rules (astrologer_approved gate + vector), audit_logs, DPDP
│   └── models.py         # SQLAlchemy models mirroring schema.sql
└── tests/golden/         # 100+ golden chart parity contract vs Jagannatha Hora
    ├── golden_manifest.json
    └── test_golden_contract.py
```

## Non-Negotiable Architecture Rules

1. **Calculate -> Match -> Combine -> Explain**: All planetary longitudes, divisional charts, dashas, and yogas are computed deterministically in `engine/`. The LLM only explains computed JSON + approved rules.
2. **Astrologer Approval Gate**: `approved_rules.astrologer_approved` defaults to `FALSE`. No rule may be used in live Q&A until reviewed and signed off (`approved_by`, `approved_at`).
3. **Post-Generation Verifier**: Every LLM response is checked by `ai/verifier.py` against the computed chart JSON and cited approved rules before delivery; unverified claims are rejected with zero charge.
4. **Unknown Birth-Time Guard**: When birth time is unknown, `engine/geocoding.py` and `engine/ephemeris.py` return a partial Chandra/date reading and refuse to guess Lagna, houses, D9, or D10.
5. **Trust & Safety**: Upfront flat price + user monthly spending cap (no per-minute billing), single plain refund policy endpoint, saved-history consistency check, DPDP consent/deletion ledger, and **Tele-MANAS 14416** distress signposting.

## Open Decisions Before Public Launch

1. **Swiss Ephemeris Licence (ADR-001)**: Decide between AGPL-3.0 (open-sourcing server code) and the **CHF 700 / 6-year professional commercial licence** before any closed-source public launch.
2. **Astrologer Sign-Off & Golden Parity**: Complete human astrologer review of the 110+ classical marriage/career rules (currently `0` approved) and export 100+ reference charts from **Jagannatha Hora** into `tests/golden/golden_manifest.json`.
3. **Two-Vendor LLM Benchmark**: Test two hosted LLM vendors on small-model latency, Hindi/Hinglish clarity, and `OutputVerifier` pass rate.
4. **Production Geocoding & Payments**: Replace dev Nominatim (`1 req/s` limit) with a local GeoNames table or paid geocoder, and confirm Razorpay merchant onboarding for astrology (`2% + GST`).
