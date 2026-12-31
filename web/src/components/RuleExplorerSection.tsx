"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Filter,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  allGrahas,
  allRules,
  booksDisagree,
  excludedTopics,
  permanentExclusions,
  rulesMetadata,
  type FullRuleRecord,
} from "@/data/astrologyData";
import ScrollReveal from "@/components/ScrollReveal";
import type { RuleArea, RuleResultTone, RuleUsageScope } from "@/types/astrology";

const INITIAL_VISIBLE_RULES = 12;
const PAGE_INCREMENT = 24;

type AreaFilter = "all" | RuleArea;
type UseFilter = "all" | RuleUsageScope;
type ResultFilter = "all" | RuleResultTone;

const RESULT_BADGE_STYLES: Record<RuleResultTone, string> = {
  Good: "border-emerald-800/30 bg-emerald-50 text-emerald-950",
  Neutral: "border-[#141311]/20 bg-[#efeae2] text-[#141311]",
  Mixed: "border-[#8c6b2f]/40 bg-amber-50 text-[#5a3e0d]",
  Difficult: "border-rose-900/30 bg-rose-50 text-rose-950",
};

function matchesSearch(rule: FullRuleRecord, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return (
    rule.id.toLowerCase().includes(q) ||
    rule.topic.toLowerCase().includes(q) ||
    rule.ifCondition.toLowerCase().includes(q) ||
    rule.thenEffect.toLowerCase().includes(q) ||
    rule.book.toLowerCase().includes(q) ||
    rule.verse.toLowerCase().includes(q) ||
    (rule.exceptionNote ?? "").toLowerCase().includes(q) ||
    (rule.disagreementNote ?? "").toLowerCase().includes(q)
  );
}

export function RuleExplorerSection() {
  const [areaFilter, setAreaFilter] = useState<AreaFilter>("all");
  const [useFilter, setUseFilter] = useState<UseFilter>("all");
  const [resultFilter, setResultFilter] = useState<ResultFilter>("all");
  const [bookFilter, setBookFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_RULES);
  const [exclusionsOpen, setExclusionsOpen] = useState<boolean>(false);

  const bookOptions = useMemo(
    () =>
      Object.entries(rulesMetadata.countsByBook).map(([book, counts]) => ({
        book,
        total: counts.total,
      })),
    []
  );

  const filteredRules = useMemo(() => {
    const trimmed = searchQuery.trim();
    return allRules.filter((rule) => {
      if (areaFilter !== "all" && rule.area !== areaFilter) return false;
      if (useFilter !== "all" && rule.useInApp !== useFilter) return false;
      if (resultFilter !== "all" && rule.result !== resultFilter) return false;
      if (bookFilter !== "all" && rule.book !== bookFilter) return false;
      return matchesSearch(rule, trimmed);
    });
  }, [areaFilter, useFilter, resultFilter, bookFilter, searchQuery]);

  const visibleRules = filteredRules.slice(0, visibleCount);
  const hasMore = visibleCount < filteredRules.length;
  const hasActiveFilter =
    areaFilter !== "all" ||
    useFilter !== "all" ||
    resultFilter !== "all" ||
    bookFilter !== "all" ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setAreaFilter("all");
    setUseFilter("all");
    setResultFilter("all");
    setBookFilter("all");
    setSearchQuery("");
    setVisibleCount(INITIAL_VISIBLE_RULES);
  };

  return (
    <section
      id="rules-grahas"
      className="section-paper relative border-b border-[#141311]/12 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <ScrollReveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b4e16]">
              04 · Classical Corpus &amp; Navagraha
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#141311]">
              Inspect all{" "}
              <em className="font-normal italic text-[#6b4e16]">110 rules</em>{" "}
              and the 9 Grahas before a single line ships.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#4d4841]">
              Every verse below is paraphrased in plain language from six
              classical Sanskrit works. Nothing is hidden behind a score, and
              harsh or unsafe topics stay permanently excluded.
            </p>
          </div>
        </ScrollReveal>

        {/* Prominent Governance Banner */}
        <ScrollReveal delay={0.05} className="mt-8">
          <div
            role="status"
            className="rounded-2xl border-2 border-[#8c6b2f] bg-[#efeae2] p-5 sm:p-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#6b4e16]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-[#141311] sm:text-base">
                    0 / 110 rules astrologer-approved yet (all marked &apos;To
                    check&apos; — none ship in production until Check = OK)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4d4841]">
                    {rulesMetadata.epistemicFraming}{" "}
                    {rulesMetadata.sourceLicenseNote}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2 text-[11px] font-semibold">
                <span className="rounded-full border border-[#141311]/20 bg-[#f7f4ef] px-3 py-1 text-[#141311] tabular-nums">
                  {rulesMetadata.secondSourceAuditCounts.agrees} Second-source agrees
                </span>
                <span className="rounded-full border border-[#6b4e16]/35 bg-[#f7f4ef] px-3 py-1 text-[#6b4e16] tabular-nums">
                  {rulesMetadata.secondSourceAuditCounts.differsOrNeedsEditionNote} Edition notes
                </span>
                <span className="rounded-full border border-[#141311]/20 bg-[#f7f4ef] px-3 py-1 text-[#4d4841] tabular-nums">
                  {rulesMetadata.secondSourceAuditCounts.notChecked} Await primary check
                </span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Interactive Filter Controls */}
        <div className="mt-8 rounded-2xl border border-[#141311]/15 bg-[#efeae2]/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141311]/12 pb-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#141311]">
              <Filter className="h-4 w-4 text-[#6b4e16]" aria-hidden="true" />
              <span>Filter 110 Classical Rules</span>
            </div>

            <div className="flex items-center gap-3">
              <p className="text-xs font-medium text-[#4d4841] tabular-nums" aria-live="polite">
                Showing <strong className="text-[#141311]">{visibleRules.length}</strong> of{" "}
                <strong className="text-[#141311]">{filteredRules.length}</strong> matching rules
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-full border border-[#141311]/25 bg-[#f7f4ef] px-3 py-1 text-xs font-medium text-[#141311] transition-colors hover:border-[#6b4e16] hover:text-[#6b4e16]"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            {/* Search Input */}
            <div className="lg:col-span-5">
              <label
                htmlFor="rule-search-input"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#4d4841]"
              >
                Search rule ID, condition, effect, or verse
              </label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4d4841]"
                  aria-hidden="true"
                />
                <input
                  id="rule-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(INITIAL_VISIBLE_RULES);
                  }}
                  placeholder="e.g. 7th lord, Cancer, Gajakesari, MAR-014..."
                  className="w-full rounded-xl border border-[#141311]/20 bg-[#f7f4ef] py-2.5 pl-10 pr-4 text-sm text-[#141311] placeholder:text-[#4d4841]/70"
                />
              </div>
            </div>

            {/* Book Select */}
            <div className="lg:col-span-4">
              <label
                htmlFor="rule-book-select"
                className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#4d4841]"
              >
                Classical Source Book
              </label>
              <select
                id="rule-book-select"
                value={bookFilter}
                onChange={(e) => {
                  setBookFilter(e.target.value);
                  setVisibleCount(INITIAL_VISIBLE_RULES);
                }}
                className="mt-1.5 w-full rounded-xl border border-[#141311]/20 bg-[#f7f4ef] px-3.5 py-2.5 text-sm text-[#141311]"
              >
                <option value="all">All 6 Books (110 rules)</option>
                {bookOptions.map(({ book, total }) => (
                  <option key={book} value={book}>
                    {book} ({total})
                  </option>
                ))}
              </select>
            </div>

            {/* Use-in-app filter */}
            <div className="lg:col-span-3">
              <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#4d4841]">
                Use-in-app Gate
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by use-in-app scope">
                {(
                  [
                    { value: "all", label: "All" },
                    { value: "Yes", label: `Yes (${rulesMetadata.countsByUseInApp.Yes.total})` },
                    { value: "Careful", label: `Careful (${rulesMetadata.countsByUseInApp.Careful.total})` },
                  ] as const
                ).map((opt) => {
                  const active = useFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setUseFilter(opt.value);
                        setVisibleCount(INITIAL_VISIBLE_RULES);
                      }}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-[#141311] bg-[#141311] text-[#f7f4ef]"
                          : "border-[#141311]/20 bg-[#f7f4ef] text-[#141311] hover:border-[#6b4e16]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Area & Result Pill Rows */}
          <div className="mt-4 flex flex-col gap-4 border-t border-[#141311]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by life area">
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#4d4841]">
                Area:
              </span>
              {(
                [
                  { value: "all", label: `All (${rulesMetadata.totalRules})` },
                  { value: "marriage", label: `Marriage (${rulesMetadata.countsByArea.marriage})` },
                  { value: "career", label: `Career (${rulesMetadata.countsByArea.career})` },
                ] as const
              ).map((opt) => {
                const active = areaFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setAreaFilter(opt.value);
                      setVisibleCount(INITIAL_VISIBLE_RULES);
                    }}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#6b4e16] bg-[#6b4e16] text-[#f7f4ef]"
                        : "border-[#141311]/20 bg-[#f7f4ef] text-[#141311] hover:border-[#6b4e16]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by classical result tone">
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#4d4841]">
                Result:
              </span>
              {(
                [
                  { value: "all", label: "All" },
                  { value: "Good", label: `Good (${rulesMetadata.countsByResult.Good.total})` },
                  { value: "Neutral", label: `Neutral (${rulesMetadata.countsByResult.Neutral.total})` },
                  { value: "Difficult", label: `Difficult (${rulesMetadata.countsByResult.Difficult.total})` },
                  { value: "Mixed", label: `Mixed (${rulesMetadata.countsByResult.Mixed.total})` },
                ] as const
              ).map((opt) => {
                const active = resultFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setResultFilter(opt.value);
                      setVisibleCount(INITIAL_VISIBLE_RULES);
                    }}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#141311] bg-[#141311] text-[#f7f4ef]"
                        : "border-[#141311]/20 bg-[#f7f4ef] text-[#141311] hover:border-[#6b4e16]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Rule Cards Grid */}
        {visibleRules.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#141311]/15 bg-[#efeae2]/60 p-8 text-center">
            <p className="font-display text-lg font-medium text-[#141311]">
              No classical rules match those filters.
            </p>
            <p className="mt-1 text-sm text-[#4d4841]">
              Try clearing the search term or resetting filters to inspect all
              110 extracted rules.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-pill btn-pill-ink mt-4"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {visibleRules.map((rule) => (
              <article
                key={rule.id}
                className="card-editorial flex flex-col justify-between rounded-2xl bg-white p-5 sm:p-6"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#141311] px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#f7f4ef] tabular-nums">
                        {rule.id}
                      </span>
                      <span className="rounded-full border border-[#141311]/15 bg-[#efeae2] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#141311]">
                        {rule.area}
                      </span>
                      <span className="text-xs font-medium text-[#4d4841]">
                        {rule.topic}
                      </span>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        RESULT_BADGE_STYLES[rule.result]
                      }`}
                    >
                      {rule.result}
                    </span>
                  </div>

                  {/* Condition & Effect */}
                  <div className="mt-4 space-y-2.5 text-sm">
                    <p className="leading-relaxed text-[#141311]">
                      <span className="font-semibold text-[#6b4e16]">IF: </span>
                      {rule.ifCondition}
                    </p>
                    <p className="leading-relaxed text-[#4d4841]">
                      <span className="font-semibold text-[#141311]">
                        THEN (according to this book):{" "}
                      </span>
                      {rule.thenEffect}
                    </p>
                  </div>

                  {/* Careful Guidance & Exception / Disagreement Notes */}
                  <div className="mt-4 space-y-2">
                    {rule.useInApp === "Careful" && (
                      <div className="flex items-start gap-2 rounded-lg border border-[#8c6b2f]/35 bg-amber-50/70 px-3 py-2 text-xs leading-relaxed text-[#5a3e0d]">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          <strong>Careful:</strong> Never shown alone, never
                          certain. Requires holistic chart exceptions &amp;
                          astrologer review.
                        </span>
                      </div>
                    )}

                    {rule.exceptionNote && (
                      <div className="rounded-lg border border-[#141311]/12 bg-[#efeae2]/70 px-3 py-2 text-xs leading-relaxed text-[#141311]">
                        <span className="font-semibold text-[#6b4e16]">
                          Exception / Audit note:{" "}
                        </span>
                        {rule.exceptionNote}
                      </div>
                    )}

                    {rule.disagreementNote && (
                      <div className="flex items-start gap-2 rounded-lg border border-[#6b4e16]/30 bg-[#f7f4ef] px-3 py-2 text-xs leading-relaxed text-[#141311]">
                        <Scale
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6b4e16]"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="text-[#6b4e16]">
                            Book disagreement (BPHS is main book when texts
                            disagree):{" "}
                          </strong>
                          {rule.disagreementNote}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer metadata */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#141311]/10 pt-3 text-xs text-[#4d4841]">
                  <p className="font-medium text-[#141311]">
                    <BookOpen
                      className="mr-1 inline h-3.5 w-3.5 text-[#6b4e16]"
                      aria-hidden="true"
                    />
                    {rule.book} · <span className="tabular-nums">{rule.verse}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-[#141311]/15 bg-[#f7f4ef] px-2 py-0.5 text-[11px] font-medium text-[#4d4841]">
                      {rule.kbAuditStatus}
                    </span>
                    <span className="rounded border border-[#6b4e16]/35 bg-[#efeae2] px-2 py-0.5 text-[11px] font-semibold text-[#6b4e16]">
                      {rule.rawCheckColumn}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination / Show More Controls */}
        {filteredRules.length > INITIAL_VISIBLE_RULES && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {hasMore && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(prev + PAGE_INCREMENT, filteredRules.length)
                    )
                  }
                  className="btn-pill btn-pill-ink"
                >
                  Show{" "}
                  {Math.min(
                    PAGE_INCREMENT,
                    filteredRules.length - visibleCount
                  )}{" "}
                  more rules
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredRules.length)}
                  className="rounded-full border border-[#141311]/25 bg-[#efeae2] px-4 py-2.5 text-xs font-semibold text-[#141311] transition-colors hover:border-[#6b4e16]"
                >
                  Show all {filteredRules.length}
                </button>
              </>
            )}
            {visibleCount > INITIAL_VISIBLE_RULES && (
              <button
                type="button"
                onClick={() => setVisibleCount(INITIAL_VISIBLE_RULES)}
                className="rounded-full border border-[#141311]/20 px-4 py-2.5 text-xs font-medium text-[#4d4841] hover:text-[#141311]"
              >
                Collapse to {INITIAL_VISIBLE_RULES}
              </button>
            )}
          </div>
        )}

        {/* Where Classical Books Disagree */}
        <ScrollReveal delay={0.05} className="mt-14">
          <div className="rounded-2xl border border-[#141311]/15 bg-[#efeae2] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 border-b border-[#141311]/12 pb-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6b4e16]">
                  Transparent Conflict Handling
                </p>
                <h3 className="font-display mt-1 text-xl font-medium text-[#141311]">
                  When classical books disagree, we keep both visible (BPHS as
                  main book)
                </h3>
              </div>
              <span className="text-xs font-medium text-[#4d4841]">
                4 tracked disagreements from team sheet
              </span>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {booksDisagree.map((item) => (
                <article
                  key={item.condition}
                  className="rounded-xl border border-[#141311]/12 bg-[#f7f4ef] p-4 text-xs leading-relaxed"
                >
                  <p className="font-display text-base font-medium text-[#141311]">
                    {item.condition}
                  </p>
                  <p className="mt-2 text-[#4d4841]">
                    <strong className="text-[#141311]">
                      {item.oneBookVerse}:
                    </strong>{" "}
                    {item.oneBookSays}
                  </p>
                  <p className="mt-1 text-[#4d4841]">
                    <strong className="text-[#141311]">
                      {item.otherBookVerse}:
                    </strong>{" "}
                    {item.otherBookSays}
                  </p>
                  <p className="mt-2.5 border-t border-[#141311]/10 pt-2 font-medium text-[#6b4e16]">
                    Policy: {item.suggestedHandling}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Collapsible Permanently Excluded Topics Disclosure */}
        <div className="mt-6 rounded-2xl border border-[#141311]/18 bg-white">
          <button
            type="button"
            aria-expanded={exclusionsOpen}
            aria-controls="excluded-topics-panel"
            onClick={() => setExclusionsOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck
                className="h-5 w-5 shrink-0 text-[#6b4e16]"
                aria-hidden="true"
              />
              <div>
                <p className="font-display text-base font-medium text-[#141311] sm:text-lg">
                  Permanently Excluded Topics ({permanentExclusions.length}{" "}
                  categories · {excludedTopics.length} verse groups left out)
                </p>
                <p className="text-xs text-[#4d4841]">
                  Partner death, child marriage, caste/body/sexual character,
                  named illness/medical, and character-judging verses never enter
                  the app.
                </p>
              </div>
            </div>
            {exclusionsOpen ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#141311]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#141311]" aria-hidden="true" />
            )}
          </button>

          {exclusionsOpen && (
            <div
              id="excluded-topics-panel"
              className="border-t border-[#141311]/12 px-6 py-5"
            >
              <div className="flex flex-wrap gap-2">
                {permanentExclusions.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-rose-900/25 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-950"
                  >
                    Excluded: {item}
                  </span>
                ))}
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {excludedTopics.map((row) => (
                  <div
                    key={`${row.book}-${row.verses}`}
                    className="rounded-xl border border-[#141311]/12 bg-[#f7f4ef] p-3.5 text-xs leading-relaxed"
                  >
                    <p className="font-semibold text-[#141311]">
                      {row.book} · <span className="tabular-nums">{row.verses}</span>
                    </p>
                    <p className="mt-1 text-[#4d4841]">
                      <strong>Left out:</strong> {row.whatTheySay}
                    </p>
                    <p className="mt-1 text-[#6b4e16]">
                      <strong>Why:</strong> {row.whyLeftOut}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Part 2: All 9 Vedic Grahas (Navagraha) */}
        <div id="grahas" className="mt-20 border-t border-[#141311]/15 pt-16">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b4e16]">
                Navagraha Reference · 9 Grahas
              </p>
              <h3 className="font-display mt-2 text-[clamp(1.75rem,3.2vw,2.6rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141311]">
                The nine Grahas,{" "}
                <em className="font-normal italic text-[#6b4e16]">
                  grounded in Brihat Jataka &amp; Phaladeepika
                </em>
                .
              </h3>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#4d4841]">
                Astronomical positions come from Swiss Ephemeris; traditional
                significations, Drishti (aspects), combustion limits, and caveats
                come strictly from named classical texts.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allGrahas.map((graha, idx) => (
              <ScrollReveal key={graha.id} delay={0.03 * (idx % 3)}>
                <article className="card-editorial flex h-full flex-col justify-between rounded-2xl bg-white p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                          {graha.englishName} · {graha.vimshottariYears} yr Dasha
                        </p>
                        <h4 className="font-display mt-1 text-xl font-medium text-[#141311]">
                          {graha.sanskritName}
                        </h4>
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c9a35c]/50 bg-[#efeae2] font-display text-lg text-[#6b4e16]"
                      >
                        {graha.symbol}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-full border border-[#141311]/15 bg-[#efeae2] px-2.5 py-0.5 font-medium text-[#141311]">
                        {graha.tattva}
                      </span>
                      <span className="rounded-full border border-[#141311]/15 bg-[#f7f4ef] px-2.5 py-0.5 font-medium text-[#4d4841]">
                        {graha.nature}
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-2.5 border-y border-[#141311]/10 py-3 text-xs">
                      <div>
                        <dt className="font-semibold text-[#4d4841]">Exalted</dt>
                        <dd className="mt-0.5 text-[#141311]">{graha.exaltedSign}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#4d4841]">Debilitated</dt>
                        <dd className="mt-0.5 text-[#141311]">{graha.debilitatedSign}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="font-semibold text-[#4d4841]">
                          Ruled Nakshatras
                        </dt>
                        <dd className="mt-0.5 text-[#141311]">
                          {graha.ruledNakshatras.join(", ")}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="font-semibold text-[#4d4841]">Drishti (Aspect)</dt>
                        <dd className="mt-0.5 text-[#141311]">{graha.drishti}</dd>
                      </div>
                    </dl>

                    <div className="mt-4 space-y-3 text-xs">
                      <div>
                        <p className="font-semibold uppercase tracking-[0.1em] text-[#6b4e16]">
                          Career Significations
                        </p>
                        <ul className="mt-1 space-y-1 text-[#4d4841]">
                          {graha.careerSignifications.slice(0, 3).map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <Sparkles
                                className="mt-0.5 h-3 w-3 shrink-0 text-[#8c6b2f]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="font-semibold uppercase tracking-[0.1em] text-[#6b4e16]">
                          Marriage Significations
                        </p>
                        <ul className="mt-1 space-y-1 text-[#4d4841]">
                          {graha.marriageSignifications.slice(0, 3).map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <Sparkles
                                className="mt-0.5 h-3 w-3 shrink-0 text-[#8c6b2f]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#8c6b2f]/30 bg-[#efeae2]/85 p-3 text-xs leading-relaxed text-[#4d4841]">
                    <p className="font-semibold text-[#141311]">
                      Combustion &amp; Classical Limits:
                    </p>
                    <p className="mt-0.5">{graha.combustionLimit}</p>
                    <p className="mt-1 text-[#141311]">{graha.limitsCaveat}</p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default RuleExplorerSection;
