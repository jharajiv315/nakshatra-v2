"use client";

import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { trustGaps } from "@/data/astrologyData";
import ScrollReveal from "@/components/ScrollReveal";

export function GapTableSection() {
  return (
    <section
      id="trust-gaps"
      className="section-midnight relative border-b border-[#e8c987]/20 bg-[#070a24] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header */}
        <ScrollReveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e8c987]">
              02 · Market Trust Gaps
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#f7f4ef]">
              What annoys users today—and what{" "}
              <em className="font-normal italic text-[#e8c987]">Nakshatra</em>{" "}
              changes by design.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#c8c4bc]">
              Audited directly against Melooha and AstroTalk user reviews,
              pricing pages, and privacy disclosures. Every fix below has a
              concrete engineering or policy check attached to it.
            </p>
          </div>
        </ScrollReveal>

        {/* Desktop Editorial Comparison Table */}
        <ScrollReveal delay={0.06} className="mt-12 hidden md:block">
          <div className="overflow-hidden rounded-2xl border border-[#e8c987]/22 bg-[#0e1438]/75">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Comparison of existing astrology platform trust gaps on Melooha
                and AstroTalk versus Nakshatra&apos;s design and verification
                mechanisms.
              </caption>
              <thead>
                <tr className="border-b border-[#e8c987]/20 bg-[#060a26]/85 text-xs font-semibold uppercase tracking-[0.13em]">
                  <th scope="col" className="w-[22%] px-6 py-4 text-[#e8c987]">
                    Trust Dimension
                  </th>
                  <th scope="col" className="w-[38%] px-6 py-4 text-[#f7f4ef]">
                    What annoys users today (Melooha / AstroTalk)
                  </th>
                  <th scope="col" className="w-[40%] px-6 py-4 text-[#e8c987]">
                    What Nakshatra does + Verification
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e8c987]/14 text-sm">
                {trustGaps.map((row) => (
                  <tr
                    key={row.id}
                    className="align-top transition-colors hover:bg-[#121842]/70"
                  >
                    <th
                      scope="row"
                      className="px-6 py-5 font-display text-base font-medium text-[#f7f4ef]"
                    >
                      {row.dimension}
                    </th>
                    <td className="px-6 py-5 text-[#c8c4bc]">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#e8c987]"
                          aria-hidden="true"
                        />
                        <p className="leading-relaxed">{row.marketGap}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-[#efeae2]">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9a8cff]"
                          aria-hidden="true"
                        />
                        <div className="space-y-2.5">
                          <p className="leading-relaxed text-[#f7f4ef]">
                            {row.nakshatraFix}
                          </p>
                          <p className="inline-flex items-start gap-1.5 rounded-lg border border-[#9a8cff]/30 bg-[#9a8cff]/10 px-3 py-1.5 text-xs leading-relaxed text-[#d8d2ff]">
                            <ShieldCheck
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9a8cff]"
                              aria-hidden="true"
                            />
                            <span>
                              <strong className="font-semibold">Check:</strong>{" "}
                              {row.verificationMechanism}
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>

        {/* Mobile Stacked Comparison Cards (prevents horizontal scroll) */}
        <div className="mt-10 space-y-5 md:hidden">
          {trustGaps.map((row, idx) => (
            <ScrollReveal key={row.id} delay={0.04 * idx}>
              <article className="card-editorial-dark rounded-2xl p-5">
                <h3 className="font-display text-lg font-medium text-[#f7f4ef]">
                  {row.dimension}
                </h3>

                <div className="mt-4 rounded-xl border border-[#e8c987]/20 bg-[#060a26]/80 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#e8c987]">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>What annoys users today</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#c8c4bc]">
                    {row.marketGap}
                  </p>
                </div>

                <div className="mt-3 rounded-xl border border-[#9a8cff]/30 bg-[#121842]/90 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#d8d2ff]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#9a8cff]" aria-hidden="true" />
                    <span>What Nakshatra does</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#f7f4ef]">
                    {row.nakshatraFix}
                  </p>
                  <p className="mt-2.5 border-t border-[#9a8cff]/20 pt-2 text-[11px] leading-relaxed text-[#d8d2ff]">
                    <strong className="font-semibold">Check:</strong>{" "}
                    {row.verificationMechanism}
                  </p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default GapTableSection;
