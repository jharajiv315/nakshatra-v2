"use client";

import { AlertTriangle, CheckCircle2, Milestone, Sparkles } from "lucide-react";
import {
  revenueScenarios,
  roadmapPhases,
  unitEconomicsNotes as unitEconomics,
} from "@/data/astrologyData";
import ScrollReveal from "@/components/ScrollReveal";

const PHASE_STAGE_LABELS = [
  {
    step: "01 · Demo (Current)",
    badge: "Live Static Preview",
    summaryFocus:
      "Public research demo: 6-step explainability UI, North/South SVG Kundli presets, 110 searchable rules (0 approved), 9 Grahas & trust-gap transparency.",
  },
  {
    step: "02 · Engine Proof",
    badge: "Days 21–45",
    summaryFocus:
      "100+ golden chart tests vs. Jagannatha Hora & NASA/JPL, Swiss Ephemeris AGPL vs. CHF 700/6yr licence decision, and astrologer Check=OK sign-off.",
  },
  {
    step: "03 · MVP",
    badge: "Days 46–70",
    summaryFocus:
      "User accounts, family charts, D1/D9 calculations, Vimshottari Dasha, Ashtakoota matching, cited AI chat with verifier, PDF export & price-first Razorpay (2% + GST).",
  },
  {
    step: "04 · Trust & Growth",
    badge: "Days 71–90+",
    summaryFocus:
      "Verified human astrologer handoff, sharing-led organic loops (free friend/family charts), Hindi-first voice & chat, and Indian diaspora expansion.",
  },
] as const;

export function RoadmapSection() {
  return (
    <section
      id="roadmap"
      className="section-cream relative border-b border-[#141311]/12 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <ScrollReveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b4e16]">
              06 · Phased Execution &amp; Scenario Economics
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#141311]">
              From static proof to{" "}
              <em className="font-normal italic text-[#6b4e16]">
                verified trust
              </em>
              —before spending on ads.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#4d4841]">
              Each stage has a hard exit gate. Paid acquisition stays paused
              until astrologer sign-off, 100-chart ephemeris precision, and
              sharing-led retention clear validation.
            </p>
          </div>
        </ScrollReveal>

        {/* 4-Phase Roadmap */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {roadmapPhases.map((phase, idx) => {
            const stageMeta = PHASE_STAGE_LABELS[idx] ?? {
              step: phase.phase,
              badge: phase.window,
              summaryFocus: phase.summary,
            };

            return (
              <ScrollReveal key={phase.id} delay={0.05 * idx}>
                <article className="card-editorial flex h-full flex-col justify-between rounded-2xl bg-[#f7f4ef] p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                        <Milestone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{stageMeta.step}</span>
                      </span>
                      <span className="rounded-full border border-[#141311]/15 bg-[#efeae2] px-2.5 py-0.5 text-[11px] font-medium text-[#141311]">
                        {idx === 0 ? stageMeta.badge : phase.window}
                      </span>
                    </div>

                    <h3 className="font-display mt-3.5 text-xl font-medium leading-snug text-[#141311]">
                      {phase.title}
                    </h3>

                    <p className="mt-2 text-xs font-medium leading-relaxed text-[#6b4e16]">
                      {stageMeta.summaryFocus}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-[#141311]/10 pt-3.5 text-xs leading-relaxed text-[#4d4841]">
                      {phase.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6b4e16]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 rounded-xl border border-[#141311]/12 bg-[#efeae2]/85 p-3 text-xs leading-relaxed text-[#141311]">
                    <span className="font-semibold text-[#6b4e16]">Exit gate: </span>
                    {phase.exitGate}
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Unit Economics & Revenue Scenarios */}
        <ScrollReveal delay={0.08} className="mt-14">
          <div className="rounded-2xl border border-[#141311]/18 bg-[#f7f4ef] p-6 sm:p-8">
            {/* Unmistakable Untested Scenario Warning */}
            <div
              role="note"
              className="flex flex-col gap-3 rounded-xl border-2 border-[#8c6b2f] bg-[#efeae2] p-4 sm:flex-row sm:items-start sm:p-5"
            >
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#6b4e16]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6b4e16]">
                  Untested Scenario Model — Not a Forecast or Guarantee
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#141311]">
                  The three scale bands below are pure arithmetic stress-tests
                  assuming ₹350/month spend per paying user (midpoint of
                  ₹200–₹500 reported for new AstroTalk users) and 50% direct
                  contribution margin before salaries, marketing, and tax. They
                  are <strong>not</strong> projections, and paid-install ads
                  alone at an estimated{" "}
                  <strong className="tabular-nums">
                    ₹{unitEconomics.impliedPaidInstallCacInr.toLocaleString("en-IN")}{" "}
                    CAC
                  </strong>{" "}
                  do not work without sharing-led organic loops.
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-3">
              {revenueScenarios.map((scenario) => (
                <article
                  key={scenario.id}
                  className="card-editorial flex flex-col justify-between rounded-xl bg-white p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                        {scenario.monthlyPayingUsers.toLocaleString("en-IN")} paying
                        users / mo
                      </span>
                      <span className="rounded-full border border-[#6b4e16]/35 bg-[#efeae2] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6b4e16]">
                        Scenario Only
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-[#141311]">
                      {scenario.label}
                    </h3>

                    <p className="mt-3 font-display text-3xl font-medium text-[#141311] tabular-nums">
                      ₹{scenario.annualGrossRevenueCr.toFixed(1)} cr
                      <span className="ml-1.5 font-sans text-xs font-normal text-[#4d4841]">
                        / yr gross
                      </span>
                    </p>

                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#141311]/10 pt-3.5 text-xs">
                      <div>
                        <dt className="text-[#4d4841]">Assumed Spend</dt>
                        <dd className="mt-0.5 font-semibold text-[#141311] tabular-nums">
                          ₹{scenario.assumedMonthlySpendInr}/mo
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4d4841]">Direct Margin</dt>
                        <dd className="mt-0.5 font-semibold text-[#141311] tabular-nums">
                          ~{scenario.estimatedContributionMarginPct}%
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-[#4d4841]">Illustrative Payback</dt>
                        <dd className="mt-0.5 font-medium text-[#141311]">
                          {scenario.paybackWindowMonths}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <p className="mt-4 rounded-lg bg-[#efeae2]/80 px-3 py-2 text-xs leading-relaxed text-[#4d4841]">
                    {scenario.caveat}
                  </p>
                </article>
              ))}
            </div>

            {/* Unit Economics Footnote */}
            <div className="mt-6 flex flex-col gap-3 border-t border-[#141311]/12 pt-5 text-xs text-[#4d4841] lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-2">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#6b4e16]"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-[#141311]">AI &amp; Payments Cost Note:</strong>{" "}
                  {unitEconomics.aiMixNote} Payment gateway budgeted at
                  price-first Razorpay (~2% + GST).
                </p>
              </div>
              <p className="shrink-0 font-medium text-[#141311]">
                Target CAC via sharing:{" "}
                <span className="text-[#6b4e16]">{unitEconomics.targetCacRangeInr}</span>
              </p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default RoadmapSection;
