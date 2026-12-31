"use client";

import {
  Bot,
  Compass,
  Cpu,
  Database,
  Layers,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { safetyAndGovernance } from "@/data/astrologyData";
import ScrollReveal from "@/components/ScrollReveal";

const eightProjectRules = safetyAndGovernance.eightProjectRules;
const helpline = safetyAndGovernance.helplineSignpost;
const ageAndDpdp = safetyAndGovernance.ageAndDpdpCompliance;

interface ArchitecturePillar {
  id: string;
  pillarNumber: string;
  title: string;
  subtitle: string;
  icon: typeof Compass;
  stackTags: string[];
  details: string[];
  gateOrDecision: string;
}

const ARCHITECTURE_PILLARS: ArchitecturePillar[] = [
  {
    id: "ephemeris",
    pillarNumber: "01",
    title: "Ephemeris Core",
    subtitle: "pyswisseph3 with pinned astronomical defaults",
    icon: Compass,
    stackTags: ["Python 3.13", "pyswisseph3", "Lahiri Ayanamsha", "RLock Context"],
    details: [
      "Deterministic sidereal coordinates computed before any text is generated; ayanamsha (Lahiri), house system (Whole Sign / Sripati), node mode (Mean/True), and Dasha year (365.25 / 360) are persisted with every chart.",
      "Thread-safe swe.Context() / RLock wrapper prevents global C-library ayanamsha bleed across concurrent requests.",
      "Geocoding via timezonefinder + zoneinfo/tzdata; production replaces public Nominatim (1 req/s limit) with GeoNames or a licensed geocoder.",
    ],
    gateOrDecision:
      "Pre-launch decision: AGPL compliance vs. Swiss Ephemeris CHF 700 / 6-year professional licence.",
  },
  {
    id: "custom-engine",
    pillarNumber: "02",
    title: "Custom Jyotish Engine",
    subtitle: "Pure-Python divisions, dashas & 100+ golden chart tests",
    icon: Cpu,
    stackTags: ["Nakshatra/Pada", "D9 & D10", "Vimshottari", "Ashtakoota", "Yogas & Drishti"],
    details: [
      "Computes Nakshatra & Pada, D9 (Navamsha) & D10 (Dashamsha), Vimshottari Mahadasha/Antardasha, Ashtakoota matching, Drishti aspects, and classical Yogas with cancellation checks (e.g. Kemadruma, Neecha Bhanga).",
      "Unknown birth-time safety guard returns limited Chandra-rashi / date cues only—Lagna, Bhavesha, and D9 rules remain strictly disabled.",
    ],
    gateOrDecision:
      "Exit gate: 100+ golden chart contract tests vs. Jagannatha Hora & NASA/JPL (<1′ planets, <0.1° Lagna).",
  },
  {
    id: "backend-storage",
    pillarNumber: "03",
    title: "Backend & Data Layer",
    subtitle: "FastAPI + Pydantic v2 + PostgreSQL JSONB & pgvector",
    icon: Database,
    stackTags: ["FastAPI", "Pydantic v2", "PostgreSQL JSONB", "pgvector", "Audit Logs"],
    details: [
      "Versioned PostgreSQL JSONB chart snapshots bound to engine_version and ruleset_version so every reading is reproducible.",
      "pgvector retrieval over approved_rules strictly filtered by astrologer_approved = true—unverified draft rules cannot reach live users.",
      "Q&A history consistency store + spending-cap guardrails before checkout.",
    ],
    gateOrDecision:
      "Zero unapproved rules in production: all 110 team rules start blocked (Check = To check).",
  },
  {
    id: "frontend-ui",
    pillarNumber: "04",
    title: "Editorial Frontend",
    subtitle: "Next.js 15 + SVG Kundlis + Three.js + GSAP / Lenis",
    icon: Layers,
    stackTags: ["Next.js 15", "React 19", "North/South SVG", "Three.js", "Framer / GSAP / Lenis"],
    details: [
      "Interactive North Indian diamond & South Indian perimeter SVG charts with keyboard-accessible house inspection and reasoning-chain highlighting.",
      "Three.js zodiac starfield capped at DPR ≤ 2 inside an ErrorBoundary, paired with reduced-motion-aware Framer Motion, GSAP ScrollTrigger, and Lenis.",
    ],
    gateOrDecision:
      "WCAG AA contrast, zero opacity-0 lock, and progressive enhancement without JS breakage.",
  },
  {
    id: "ai-layer",
    pillarNumber: "05",
    title: "Bounded AI Writer & Verifier",
    subtitle: "Single vendor-swappable SDK + post-generation fact check",
    icon: Bot,
    stackTags: ["No LangChain", "Vendor-Swappable SDK", "PII Stripped", "Post-Gen Verifier"],
    details: [
      "Thin single-protocol LLM interface (no LangChain or LlamaIndex dependency bloat), routing ~80% routine phrasing to a small model and ~20% complex synthesis to a stronger model (~₹0.59/answer target).",
      "PII (name, exact birth date, birthplace) is stripped before any LLM call.",
      "Post-generation verifier rejects any planet, sign, house, date, percentage probability, or verse ID not present in the computed chart JSON.",
    ],
    gateOrDecision:
      "Rule of iron: AI words a pre-computed result; it never calculates degrees or chooses rules.",
  },
  {
    id: "safety-law",
    pillarNumber: "06",
    title: "Safety, DPDP & Helplines",
    subtitle: "Adults 18+, spending caps, consent/deletion & Tele-MANAS",
    icon: ShieldAlert,
    stackTags: ["18+ Gate", "Spending Caps", "DPDP Consent/Delete", "Tele-MANAS 14416"],
    details: [
      ageAndDpdp.adultGate,
      ageAndDpdp.dpdpAct,
      `${helpline.name}: ${helpline.number} (${helpline.tollFreeAlternate}). ${helpline.whenShown}`,
    ],
    gateOrDecision:
      "Zero paid remedies attached to difficult placements; zero restarting countdown timers.",
  },
];

export function ArchitectureSection() {
  return (
    <section
      id="architecture"
      className="section-midnight relative border-b border-[#e8c987]/20 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <ScrollReveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e8c987]">
              05 · Engineering Blueprint
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#f7f4ef]">
              Six-pillar architecture: deterministic{" "}
              <em className="font-normal italic text-[#e8c987]">math first</em>,
              bounded language second.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#c8c4bc]">
              Astronomy and rule matching live in testable Python code. The LLM
              only translates verified rule outputs into plain, cited language—and
              gets checked before a user sees a single word.
            </p>
          </div>
        </ScrollReveal>

        {/* Explicit Static Demo Banner */}
        <ScrollReveal delay={0.05} className="mt-8">
          <div
            role="status"
            className="flex flex-col gap-3 rounded-xl border border-[#e8c987]/40 bg-[#0e1438]/90 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <Sparkles
                className="mt-0.5 h-5 w-5 shrink-0 text-[#e8c987]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#f7f4ef]">
                  Static Web Demo — The backend, ephemeris, and database shown
                  here represent our MVP engineering plan and are not live in
                  this preview.
                </p>
                <p className="mt-1 text-xs text-[#c8c4bc]">
                  Reference code &amp; contract tests live in the companion{" "}
                  <code className="rounded bg-[#060a26] px-1.5 py-0.5 text-[#e8c987]">
                    engine/
                  </code>
                  ,{" "}
                  <code className="rounded bg-[#060a26] px-1.5 py-0.5 text-[#e8c987]">
                    ai/
                  </code>
                  ,{" "}
                  <code className="rounded bg-[#060a26] px-1.5 py-0.5 text-[#e8c987]">
                    api/
                  </code>
                  ,{" "}
                  <code className="rounded bg-[#060a26] px-1.5 py-0.5 text-[#e8c987]">
                    db/
                  </code>
                  , and{" "}
                  <code className="rounded bg-[#060a26] px-1.5 py-0.5 text-[#e8c987]">
                    tests/golden/
                  </code>{" "}
                  directories.
                </p>
              </div>
            </div>
            <span className="shrink-0 self-start rounded-full border border-[#9a8cff]/45 bg-[#9a8cff]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#d8d2ff] sm:self-center">
              Proposed MVP Plan
            </span>
          </div>
        </ScrollReveal>

        {/* 6-Pillar Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ARCHITECTURE_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <ScrollReveal key={pillar.id} delay={0.04 * (idx % 3)}>
                <article className="card-editorial-dark flex h-full flex-col justify-between rounded-2xl p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#e8c987] tabular-nums">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span>Pillar {pillar.pillarNumber}</span>
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-xl font-medium text-[#f7f4ef]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#c9a35c]">
                      {pillar.subtitle}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {pillar.stackTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#e8c987]/20 bg-[#060a26]/80 px-2 py-0.5 text-[11px] font-medium text-[#efeae2]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#c8c4bc]">
                      {pillar.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8c987]"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-5 border-t border-[#e8c987]/15 pt-3.5 text-xs leading-relaxed text-[#e8c987]">
                    {pillar.gateOrDecision}
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* 8 Non-Negotiable Project Rules */}
        <ScrollReveal delay={0.08} className="mt-10">
          <div className="rounded-2xl border border-[#e8c987]/25 bg-[#0e1438]/75 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 border-b border-[#e8c987]/15 pb-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e8c987]">
                  Architectural Invariants
                </p>
                <h3 className="font-display mt-1 text-xl font-medium text-[#f7f4ef]">
                  Eight non-negotiable engineering &amp; epistemic rules
                </h3>
              </div>
              <span className="text-xs text-[#c8c4bc]">
                Enforced in code, database schema &amp; prompt verifier
              </span>
            </div>

            <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {eightProjectRules.map((rule, index) => (
                <li
                  key={rule}
                  className="rounded-xl border border-[#e8c987]/15 bg-[#060a26]/70 p-3.5 text-xs leading-relaxed text-[#efeae2]"
                >
                  <span className="font-display text-sm font-semibold text-[#e8c987] tabular-nums">
                    0{index + 1}.
                  </span>{" "}
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default ArchitectureSection;
