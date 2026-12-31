"use client";

import { AlertCircle, ArrowUpRight, Clock, Info, TrendingUp, Users } from "lucide-react";
import { marketStats, researchData } from "@/data/astrologyData";
import ScrollReveal from "@/components/ScrollReveal";

const epistemicNote = researchData.metadata.epistemicNote;

const STAT_HIGHLIGHTS = [
  {
    id: "india-downloads-2026",
    eyebrow: "Download Surge vs. Active Reality",
    icon: TrendingUp,
  },
  {
    id: "india-market-size",
    eyebrow: "2026–2032 Market Trajectory",
    icon: ArrowUpRight,
  },
  {
    id: "astrotalk-fy26",
    eyebrow: "Incumbent Scale & Ad Spend",
    icon: TrendingUp,
  },
  {
    id: "astrosage-ai-volume",
    eyebrow: "AI Question Volume",
    icon: Users,
  },
  {
    id: "peak-midnight-hours",
    eyebrow: "Late-Night Vulnerability",
    icon: Clock,
  },
  {
    id: "ai-to-human-bridge",
    eyebrow: "The Human Handoff Gap",
    icon: Users,
  },
  {
    id: "melooha-baseline",
    eyebrow: "AI Challenger Baseline",
    icon: Info,
  },
  {
    id: "instaastro-growth",
    eyebrow: "Human Marketplace Benchmark",
    icon: TrendingUp,
  },
] as const;

export function WhyNowSection() {
  const leadStats = marketStats.slice(0, 2);
  const secondaryStats = marketStats.slice(2);

  return (
    <section
      id="why-now"
      className="section-cream relative border-b border-[#141311]/12 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Section Header */}
        <ScrollReveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b4e16]">
              01 · Why Now &amp; Market Evidence
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#141311]">
              19 crore downloads, a{" "}
              <em className="font-normal italic text-[#6b4e16]">1 am</em>{" "}
              question, and a trust deficit.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#4d4841]">
              Young Indians (18–35) open astrology apps late at night—when
              human advisors are asleep—to ask private career and marriage
              questions. Every figure below carries its exact named source and
              the caveat most pitch decks leave out.
            </p>
          </div>
        </ScrollReveal>

        {/* Epistemic Caveat Strip */}
        <ScrollReveal delay={0.05} className="mt-8">
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-[#141311]/15 bg-[#f7f4ef] px-4 py-3.5 text-xs leading-relaxed text-[#4d4841] sm:px-5"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#6b4e16]"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold text-[#141311]">
                Epistemic &amp; measurement notice:
              </strong>{" "}
              {epistemicNote}
            </p>
          </div>
        </ScrollReveal>

        {/* Asymmetric Lead Pair */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {leadStats.map((stat, idx) => {
            const meta = STAT_HIGHLIGHTS.find((h) => h.id === stat.id);
            const Icon = meta?.icon ?? TrendingUp;
            const spanClass = idx === 0 ? "lg:col-span-7" : "lg:col-span-5";

            return (
              <ScrollReveal
                key={stat.id}
                delay={idx * 0.06}
                className={spanClass}
              >
                <article className="card-editorial flex h-full flex-col justify-between rounded-2xl bg-[#f7f4ef] p-6 sm:p-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b4e16]">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{meta?.eyebrow ?? stat.label}</span>
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          stat.isCompanyReported
                            ? "border-[#6b4e16]/30 bg-[#efeae2] text-[#6b4e16]"
                            : "border-[#141311]/20 bg-white text-[#141311]"
                        }`}
                      >
                        {stat.isCompanyReported
                          ? "Company-reported"
                          : "Third-party press / research"}
                      </span>
                    </div>

                    <p className="mt-4 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-medium leading-[1.1] tracking-tight text-[#141311] tabular-nums">
                      {stat.value}
                    </p>
                    <h3 className="mt-2 text-sm font-semibold text-[#141311]">
                      {stat.label}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4d4841]">
                      {stat.detail}
                    </p>
                  </div>

                  <div className="mt-6 space-y-2 border-t border-[#141311]/12 pt-4 text-xs">
                    <p className="font-medium text-[#141311]">
                      Source: <span className="font-normal text-[#4d4841]">{stat.source}</span>
                    </p>
                    {stat.caveat && (
                      <p className="rounded-lg bg-[#efeae2]/85 px-3 py-2 text-[#4d4841]">
                        <strong className="font-semibold text-[#141311]">Caveat:</strong>{" "}
                        {stat.caveat}
                      </p>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Remaining 6 Sourced Benchmark Cards */}
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {secondaryStats.map((stat, idx) => {
            const meta = STAT_HIGHLIGHTS.find((h) => h.id === stat.id);
            const Icon = meta?.icon ?? Info;

            return (
              <ScrollReveal key={stat.id} delay={0.04 * (idx % 3)}>
                <article className="card-editorial flex h-full flex-col justify-between rounded-2xl bg-[#f7f4ef] p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{meta?.eyebrow ?? "Market Data"}</span>
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          stat.isCompanyReported
                            ? "border-[#6b4e16]/30 bg-[#efeae2] text-[#6b4e16]"
                            : "border-[#141311]/20 bg-white text-[#141311]"
                        }`}
                      >
                        {stat.isCompanyReported
                          ? "Company-reported"
                          : "Third-party source"}
                      </span>
                    </div>

                    <p className="mt-3.5 font-display text-2xl font-medium leading-tight text-[#141311] tabular-nums">
                      {stat.value}
                    </p>
                    <h3 className="mt-1.5 text-sm font-semibold text-[#141311]">
                      {stat.label}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4d4841]">
                      {stat.detail}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-[#141311]/12 pt-3.5 text-xs">
                    <p className="font-medium text-[#141311]">
                      Source: <span className="font-normal text-[#4d4841]">{stat.source}</span>
                    </p>
                    {stat.caveat && (
                      <p className="rounded-lg bg-[#efeae2]/85 px-3 py-2 text-[#4d4841]">
                        <strong className="font-semibold text-[#141311]">Caveat:</strong>{" "}
                        {stat.caveat}
                      </p>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhyNowSection;
