"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, ShieldCheck } from "lucide-react";
import CosmicCanvas from "@/components/CosmicCanvas";
import ErrorBoundary from "@/components/ErrorBoundary";
import type { ReasoningStep } from "@/types/astrology";

const HERO_REASONING_CHAIN: ReasoningStep[] = [
  {
    step: 1,
    stage: "Graha",
    title: "Shukra (Venus)",
    technicalValue: "14° 18' Vrishabha · Own sign",
    plainExplanation: "Significator of partnership & harmony sits in dignified strength.",
  },
  {
    step: 2,
    stage: "Nakshatra",
    title: "Rohini · Pada 2",
    technicalValue: "Ruled by Chandra",
    plainExplanation: "Adds relational steadiness and creative growth emphasis.",
  },
  {
    step: 3,
    stage: "Bhava",
    title: "7th House (Kalatra)",
    technicalValue: "Lord in Kendra · No Saturn/Mars affliction",
    plainExplanation: "Examines commitment timing and mutual support.",
  },
  {
    step: 4,
    stage: "Rule",
    title: "Rule MAR-014 (Paraphrased)",
    technicalValue: "Status: To check (0 approved)",
    plainExplanation: "Dignified 7th-lord/Venus placement favors steady partnership.",
  },
  {
    step: 5,
    stage: "Verse",
    title: "BPHS · Ch. 18 (Cited Edition)",
    technicalValue: "Secondary-checked · Own words",
    plainExplanation: "Shown verbatim by source rather than claimed as universal fate.",
  },
  {
    step: 6,
    stage: "Plain Answer",
    title: "Plain Answer with Limits",
    technicalValue: "Confidence: Classical consensus",
    plainExplanation:
      "According to this book, partnership factors align well—one rule is never a complete reading.",
    limitNote: "Illustrative demo chain. Not medical, legal, or guaranteed prediction.",
  },
];

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="top"
      className="section-midnight relative isolate overflow-hidden border-b border-[#e8c987]/20"
    >
      <ErrorBoundary fallback={null} label="CosmicCanvas">
        <CosmicCanvas />
      </ErrorBoundary>

      {/* Subtle legibility scrim so left editorial typography remains crisp over stars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060a26]/95 via-[#060a26]/82 to-[#060a26]/55"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-24 lg:pb-28 lg:pt-28">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial column (asymmetric 7-col anchor) */}
          <motion.div
            initial={false}
            animate={prefersReducedMotion ? undefined : { y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e8c987]/30 bg-[#0e1438]/85 px-3.5 py-1.5 text-xs font-medium tracking-[0.08em] text-[#e8c987] uppercase">
              <span>Explainable Jyotish Research Prototype</span>
            </div>

            <h1 className="font-display mt-6 text-[clamp(2.5rem,5.4vw,4.75rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#f7f4ef]">
              It&apos;s 1 am.{" "}
              <em className="font-normal italic text-[#e8c987]">
                Who do you ask?
              </em>
            </h1>

            <p className="font-display mt-4 text-[clamp(1.25rem,2vw,1.65rem)] font-normal leading-snug text-[#efeae2]">
              Astrology that shows its reasoning.
            </p>

            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#c8c4bc] sm:text-lg">
              Peak Indian astrology activity happens between 11 pm and 2 am—around
              the marriage and career questions people cannot ask at the dinner
              table. Instead of black-box answers or per-minute billing anxiety,
              every claim traces from planet and nakshatra to the classical verse
              and its honest limits.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#kundli-demo" className="btn-pill btn-pill-gold">
                <span>Try Demo Chart</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a href="#rules-grahas" className="btn-pill btn-pill-outline-dark">
                <BookOpen className="h-4 w-4 text-[#e8c987]" aria-hidden="true" />
                <span>Inspect 110 Rules</span>
              </a>
            </div>

            {/* Single honest trust bar */}
            <div className="mt-10 grid max-w-2xl grid-cols-1 gap-4 border-t border-[#e8c987]/20 pt-6 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#c9a35c]">
                  Classical Corpus
                </p>
                <p className="mt-1 font-display text-xl text-[#f7f4ef] tabular-nums">
                  110 rules
                </p>
                <p className="text-xs text-[#c8c4bc]">
                  52 marriage · 58 career (pending sign-off)
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#c9a35c]">
                  Source Policy
                </p>
                <p className="mt-1 font-display text-xl text-[#f7f4ef]">
                  Book-cited
                </p>
                <p className="text-xs text-[#c8c4bc]">
                  “According to this book” framing
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#c9a35c]">
                  Prototype Status
                </p>
                <p className="mt-1 font-display text-xl text-[#f7f4ef]">
                  Static demo
                </p>
                <p className="text-xs text-[#c8c4bc]">
                  Backend engine is proposed MVP
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right column: 6-node reasoning-chain strip */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#e8c987]/25 bg-[#0e1438]/88 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-[#e8c987]/15 pb-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8c987]">
                    6-Node Reasoning Chain
                  </p>
                  <p className="mt-0.5 text-xs text-[#c8c4bc]">
                    Illustrative walkthrough · Career &amp; Marriage trace
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-[#9a8cff]/40 bg-[#9a8cff]/10 px-2 py-0.5 text-[11px] font-medium text-[#d8d2ff]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Traceable</span>
                </span>
              </div>

              <ol className="mt-4 space-y-2.5" aria-label="Six-step astrology reasoning chain">
                {HERO_REASONING_CHAIN.map((node, index) => {
                  const isFinal = index === HERO_REASONING_CHAIN.length - 1;
                  return (
                    <li
                      key={node.step}
                      className={`relative rounded-lg border px-3.5 py-2.5 transition-colors ${
                        isFinal
                          ? "border-[#e8c987]/45 bg-[#151d4d]/95"
                          : "border-[#e8c987]/15 bg-[#060a26]/70 hover:border-[#e8c987]/35"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#e8c987]/40 text-[11px] font-semibold text-[#e8c987] tabular-nums">
                            {node.step}
                          </span>
                          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#c9a35c]">
                            {node.stage}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#9a8cff]">
                          {node.technicalValue}
                        </span>
                      </div>

                      <p className="mt-1 font-display text-sm font-medium text-[#f7f4ef]">
                        {node.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#c8c4bc]">
                        {node.plainExplanation}
                      </p>
                      {node.limitNote && (
                        <p className="mt-1.5 border-t border-[#e8c987]/15 pt-1.5 text-[11px] text-[#e8c987]">
                          Limit: {node.limitNote}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
