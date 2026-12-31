import { HeartHandshake, ShieldAlert } from "lucide-react";

const RESEARCH_ATTENDEES = [
  "Meet Buddhadev",
  "Zuned Bhatti",
  "Hardi Majithiya",
  "Sanket Shah",
  "Chinmay Khatu",
  "Krishnakant Rout",
  "Darshan Waghela",
  "Priaranjan Bera",
  "Parth Raval",
] as const;

export function Footer() {
  return (
    <footer className="section-midnight border-t border-[#e8c987]/20">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Demo vs MVP Disclosure */}
          <div className="lg:col-span-4">
            <p className="font-display text-2xl font-medium text-[#f7f4ef]">
              Nakshatra
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#c8c4bc]">
              Explainable Vedic astrology research demo built to replace
              black-box predictions with traceable calculations, book-cited
              rules, and honest uncertainty.
            </p>

            <div className="mt-5 rounded-lg border border-[#e8c987]/25 bg-[#0e1438]/75 p-4 text-xs leading-relaxed text-[#e6e1d6]">
              <p className="font-semibold uppercase tracking-[0.12em] text-[#e8c987]">
                Static Demo vs. Proposed MVP
              </p>
              <p className="mt-1.5 text-[#c8c4bc]">
                This site is a <strong className="text-[#f7f4ef]">static frontend research prototype</strong>.
                Sample kundli charts are illustrative. The Swiss Ephemeris
                calculation engine, FastAPI backend, PostgreSQL/pgvector store,
                and post-generation LLM verifier are proposed MVP architecture
                blueprints—not a live production service yet.
              </p>
            </div>
          </div>

          {/* Honest Disclaimer & Safety */}
          <div className="lg:col-span-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#e8c987]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Honest Framing &amp; Safeguards</span>
            </p>

            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#c8c4bc]">
              <li>
                <strong className="text-[#f7f4ef]">“According to this book”:</strong>{" "}
                All 110 extracted marriage and career rules are marked{" "}
                <em>To check</em> (0 astrologer-approved yet) and remain
                paraphrased research drafts.
              </li>
              <li>
                <strong className="text-[#f7f4ef]">Guidance &amp; reflection (18+):</strong>{" "}
                Intended for adults 18+ for cultural guidance and self-reflection,
                never as medical, diagnostic, death, legal, or guaranteed
                financial advice.
              </li>
              <li>
                <strong className="text-[#f7f4ef]">DPDP privacy notice:</strong>{" "}
                This static demo stores or transmits zero personal birth data.
                The proposed MVP enforces explicit DPDP consent and full chart/account
                deletion controls.
              </li>
            </ul>

            <div className="mt-4 rounded-lg border border-[#9a8cff]/35 bg-[#9a8cff]/10 p-3.5 text-xs text-[#e6e1d6]">
              <p className="flex items-center gap-1.5 font-semibold text-[#d8d2ff]">
                <HeartHandshake className="h-4 w-4 text-[#9a8cff]" aria-hidden="true" />
                <span>Need someone to talk to right now?</span>
              </p>
              <p className="mt-1 leading-relaxed text-[#c8c4bc]">
                If you are feeling overwhelmed or in distress, reach India&apos;s
                24/7 free mental health helpline{" "}
                <strong className="text-[#f7f4ef]">Tele-MANAS at 14416</strong>{" "}
                (or <span className="tabular-nums">1800-891-4416</span>).
              </p>
            </div>
          </div>

          {/* Research Credits */}
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e8c987]">
              Research Credits · MoM 28 Dec 2026
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#c8c4bc]">
              Synthesized from the team&apos;s 28–31 Dec 2026 research meetings,
              classical text audit, and architecture working group:
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#efeae2]">
              {RESEARCH_ATTENDEES.map((name) => (
                <li key={name} className="truncate">
                  {name}
                </li>
              ))}
              <li className="font-medium text-[#e8c987]">MVJCP (Research Contributor)</li>
            </ul>

            <div className="mt-6 border-t border-[#e8c987]/15 pt-4 text-xs text-[#c8c4bc]">
              <p>
                Quick jumps:{" "}
                <a href="#why-now" className="underline decoration-[#e8c987]/40 hover:text-[#e8c987]">
                  Why Now
                </a>
                {" · "}
                <a href="#kundli-demo" className="underline decoration-[#e8c987]/40 hover:text-[#e8c987]">
                  Kundli Demo
                </a>
                {" · "}
                <a href="#rules-grahas" className="underline decoration-[#e8c987]/40 hover:text-[#e8c987]">
                  Rules &amp; Grahas
                </a>
                {" · "}
                <a href="#architecture" className="underline decoration-[#e8c987]/40 hover:text-[#e8c987]">
                  Architecture
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#e8c987]/15 pt-6 text-xs text-[#c8c4bc] sm:flex-row sm:items-center">
          <p>
            Nakshatra · Explainable Astrology Research Prototype (Static Demo)
          </p>
          <p>
            Built with Fraunces, Inter, Next.js, Three.js &amp; classical source
            citations.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
