"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Info,
  MapPin,
  Scale,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";
import {
  DEFAULT_KUNDLI_PRESET_ID,
  getHighlightedHousesForStep,
  kundliPresets,
  UNKNOWN_TIME_PRESET_ID,
  type CitedQuestionAnswer,
  type KundliChartData,
  type ReasoningStage,
} from "@/data/astrologyData";
import NorthIndianChartSvg from "@/components/NorthIndianChartSvg";
import SouthIndianChartSvg from "@/components/SouthIndianChartSvg";

type ChartStyle = "north" | "south";

interface BirthFormState {
  nameLabel: string;
  dob: string;
  tob: string;
  place: string;
}

const PRESET_FORM_DEFAULTS: Record<string, BirthFormState> = {
  "preset-pune-1991": {
    nameLabel: "Teaching Case (Pune, 1991)",
    dob: "1991-06-23",
    tob: "07:20",
    place: "Pune, Maharashtra, India",
  },
  "preset-cancer-exception": {
    nameLabel: "7th-House Exception Case",
    dob: "1995-04-12",
    tob: "10:15",
    place: "Mumbai, Maharashtra, India",
  },
  "preset-unknown-time": {
    nameLabel: "Limited Mode Sample",
    dob: "1998-08-15",
    tob: "",
    place: "Jaipur, Rajasthan, India",
  },
};

const STAGE_LABEL_MAP: Record<ReasoningStage, string> = {
  Graha: "Calculation",
  Nakshatra: "Chandra / Nakshatra",
  Bhava: "Lagna / Houses",
  Rule: "Rules Fired",
  Verse: "Exceptions / Disagreement",
  "Plain Answer": "Answer with Limits",
};

const CONFIDENCE_BADGE_STYLES: Record<
  CitedQuestionAnswer["confidenceLabel"],
  { badgeClass: string; description: string }
> = {
  "Classical consensus": {
    badgeClass:
      "border-[#1f5c3a]/35 bg-[#e4f2ea] text-[#144429]",
    description: "Multiple named texts align on this direction.",
  },
  "Single-text lead": {
    badgeClass:
      "border-[#6b4e16]/35 bg-[#f7ecd6] text-[#553c0d]",
    description: "Sourced from one classical text; awaits wider cross-check.",
  },
  "Texts disagree": {
    badgeClass:
      "border-[#4b3b8f]/35 bg-[#ece9fb] text-[#33246e]",
    description: "Named editions or books differ; both views are preserved.",
  },
};

export function KundliDemoSection() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    DEFAULT_KUNDLI_PRESET_ID
  );
  const [lastTimedPresetId, setLastTimedPresetId] = useState<string>(
    DEFAULT_KUNDLI_PRESET_ID
  );
  const [chartStyle, setChartStyle] = useState<ChartStyle>("north");
  const [activeStepNum, setActiveStepNum] = useState<number>(1);
  const [selectedHouseNum, setSelectedHouseNum] = useState<number>(2);
  const [activeQaIndex, setActiveQaIndex] = useState<number>(0);

  const [formState, setFormState] = useState<BirthFormState>(
    PRESET_FORM_DEFAULTS[DEFAULT_KUNDLI_PRESET_ID]
  );
  const [appliedMeta, setAppliedMeta] = useState<{
    nameLabel: string;
    dateLabel: string;
    timeLabel: string;
    placeLabel: string;
    isCustom: boolean;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const activePreset: KundliChartData = useMemo(() => {
    return (
      kundliPresets.find((p) => p.id === selectedPresetId) ?? kundliPresets[0]
    );
  }, [selectedPresetId]);

  const isLimitedMode = activePreset.id === UNKNOWN_TIME_PRESET_ID;

  const highlightedHouses = useMemo(
    () => getHighlightedHousesForStep(activePreset.id, activeStepNum),
    [activePreset.id, activeStepNum]
  );

  const activeStep = useMemo(() => {
    return (
      activePreset.reasoningChain.find((s) => s.step === activeStepNum) ??
      activePreset.reasoningChain[0]
    );
  }, [activePreset.reasoningChain, activeStepNum]);

  const selectedHouseData = useMemo(() => {
    return (
      activePreset.houses.find((h) => h.house === selectedHouseNum) ??
      activePreset.houses[0]
    );
  }, [activePreset.houses, selectedHouseNum]);

  const safeQaIndex =
    activeQaIndex < activePreset.sampleQuestions.length ? activeQaIndex : 0;
  const activeQa = activePreset.sampleQuestions[safeQaIndex];

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId !== UNKNOWN_TIME_PRESET_ID) {
      setLastTimedPresetId(presetId);
    }
    const defaults =
      PRESET_FORM_DEFAULTS[presetId] ??
      PRESET_FORM_DEFAULTS[DEFAULT_KUNDLI_PRESET_ID];
    setFormState(defaults);
    setAppliedMeta(null);
    setActiveStepNum(1);
    const firstHighlighted = getHighlightedHousesForStep(presetId, 1)[0] ?? 1;
    setSelectedHouseNum(firstHighlighted);
    setActiveQaIndex(0);

    const target = kundliPresets.find((p) => p.id === presetId);
    if (target) {
      setStatusMessage(
        `Loaded preset: ${target.label}. Illustrative sample chart updated.`
      );
    }
  };

  const handleToggleUnknownTime = (checked: boolean) => {
    if (checked) {
      setSelectedPresetId(UNKNOWN_TIME_PRESET_ID);
      setFormState((prev) => ({
        ...prev,
        tob: "",
      }));
      setAppliedMeta(null);
      setActiveStepNum(1);
      setSelectedHouseNum(1);
      setActiveQaIndex(0);
      setStatusMessage(
        "Birth time unknown selected. Switched to Limited Mode: Lagna and house cusps are withheld."
      );
    } else {
      const restoreId =
        lastTimedPresetId !== UNKNOWN_TIME_PRESET_ID
          ? lastTimedPresetId
          : DEFAULT_KUNDLI_PRESET_ID;
      handleSelectPreset(restoreId);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedName = formState.nameLabel.trim() || "Illustrative Profile";
    const cleanedPlace =
      formState.place.trim() || activePreset.birthMeta.placeLabel;
    const cleanedDob = formState.dob || activePreset.birthMeta.dateLabel;
    const cleanedTime = isLimitedMode
      ? "Unknown (Lagna & D9 disabled)"
      : formState.tob || activePreset.birthMeta.timeLabel;

    setAppliedMeta({
      nameLabel: cleanedName,
      dateLabel: cleanedDob,
      timeLabel: cleanedTime,
      placeLabel: cleanedPlace,
      isCustom: true,
    });
    setStatusMessage(
      `Applied birth details for ${cleanedName}. Planetary longitudes remain an illustrative static sample until pyswisseph3 is wired.`
    );
  };

  const handleStepClick = (stepNumber: number) => {
    setActiveStepNum(stepNumber);
    const stepHouses = getHighlightedHousesForStep(activePreset.id, stepNumber);
    if (stepHouses.length > 0) {
      setSelectedHouseNum(stepHouses[0]);
    }
  };

  const displayedDate =
    appliedMeta?.dateLabel ?? activePreset.birthMeta.dateLabel;
  const displayedTime =
    appliedMeta?.timeLabel ?? activePreset.birthMeta.timeLabel;
  const displayedPlace =
    appliedMeta?.placeLabel ?? activePreset.birthMeta.placeLabel;
  const displayedLabel = appliedMeta?.nameLabel ?? activePreset.label;

  return (
    <section
      id="kundli-demo"
      aria-labelledby="kundli-demo-heading"
      className="section-cream border-b border-[#141311]/12 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Section Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b4e16]">
            Interactive Kundli &amp; Reasoning Chain
          </p>
          <h2
            id="kundli-demo-heading"
            className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141311]"
          >
            Inspect the chart,{" "}
            <em className="font-normal italic text-[#6b4e16]">
              trace every claim
            </em>
            .
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4d4841] sm:text-lg">
            Switch between classical chart layouts, toggle an unknown birth time
            to watch Lagna rules turn off safely, and walk all six steps from
            sidereal degrees to book-cited guidance.
          </p>
        </div>

        {/* Prominent Static Demo Notice Banner */}
        <div
          role="note"
          className="mt-7 flex flex-col gap-3 rounded-xl border border-[#6b4e16]/35 bg-[#070a24] p-4 text-[#f7f4ef] shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#e8c987]"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#e8c987]">
                Illustrative demo chart — static sample until Swiss Ephemeris (
                <code className="font-mono text-xs text-[#f7f4ef]">
                  pyswisseph3
                </code>
                ) is wired
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#c8c4bc]">
                {activePreset.illustrativeNotice}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center self-start rounded-full border border-[#e8c987]/35 bg-[#0e1438] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#e8c987] sm:self-center">
            0 / 110 rules approved
          </span>
        </div>

        {/* Preset Selector Pills + Interactive Birth Form */}
        <div className="mt-8 rounded-2xl border border-[#141311]/14 bg-[#f7f4ef] p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[#141311]/12 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                Quick Teaching Presets
              </p>
              <p className="mt-0.5 text-xs text-[#4d4841]">
                Compare a worked Pune 1991 case, a 7th-house exception case, and
                Unknown Birth Time Limited Mode.
              </p>
            </div>

            <div
              role="group"
              aria-label="Kundli demo presets"
              className="flex flex-wrap gap-2"
            >
              {kundliPresets.map((preset) => {
                const isActive = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    aria-pressed={isActive}
                    className={`rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? "border-[#070a24] bg-[#070a24] text-[#e8c987]"
                        : "border-[#141311]/20 bg-[#efeae2] text-[#141311] hover:border-[#6b4e16]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="mt-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="kundli-name-input"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#141311]"
                >
                  <User className="h-3.5 w-3.5 text-[#6b4e16]" aria-hidden="true" />
                  <span>Name / Label</span>
                </label>
                <input
                  id="kundli-name-input"
                  type="text"
                  value={formState.nameLabel}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      nameLabel: e.target.value,
                    }))
                  }
                  placeholder="e.g. Aarav (Teaching Case)"
                  className="mt-1.5 w-full rounded-lg border border-[#141311]/20 bg-white px-3 py-2 text-sm text-[#141311] placeholder:text-[#4d4841]/70"
                />
              </div>

              <div>
                <label
                  htmlFor="kundli-dob-input"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#141311]"
                >
                  <Calendar
                    className="h-3.5 w-3.5 text-[#6b4e16]"
                    aria-hidden="true"
                  />
                  <span>Date of Birth</span>
                </label>
                <input
                  id="kundli-dob-input"
                  type="date"
                  value={formState.dob}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, dob: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#141311]/20 bg-white px-3 py-2 text-sm text-[#141311] tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="kundli-tob-input"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#141311]"
                >
                  <Clock
                    className="h-3.5 w-3.5 text-[#6b4e16]"
                    aria-hidden="true"
                  />
                  <span>Time of Birth</span>
                </label>
                <input
                  id="kundli-tob-input"
                  type="time"
                  value={formState.tob}
                  disabled={isLimitedMode}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, tob: e.target.value }))
                  }
                  aria-describedby="kundli-tob-help"
                  className="mt-1.5 w-full rounded-lg border border-[#141311]/20 bg-white px-3 py-2 text-sm text-[#141311] tabular-nums disabled:cursor-not-allowed disabled:bg-[#efeae2] disabled:text-[#4d4841]"
                />
                <p
                  id="kundli-tob-help"
                  className="mt-1 text-[11px] text-[#4d4841]"
                >
                  {isLimitedMode
                    ? "Disabled: Lagna & house cusps withheld."
                    : "±5 min accuracy required for Bhava cusps."}
                </p>
              </div>

              <div>
                <label
                  htmlFor="kundli-place-input"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#141311]"
                >
                  <MapPin
                    className="h-3.5 w-3.5 text-[#6b4e16]"
                    aria-hidden="true"
                  />
                  <span>Birth Place</span>
                </label>
                <input
                  id="kundli-place-input"
                  type="text"
                  value={formState.place}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, place: e.target.value }))
                  }
                  placeholder="City, State, Country"
                  className="mt-1.5 w-full rounded-lg border border-[#141311]/20 bg-white px-3 py-2 text-sm text-[#141311] placeholder:text-[#4d4841]/70"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-4 border-t border-[#141311]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="kundli-time-unknown"
                className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#141311]"
              >
                <input
                  id="kundli-time-unknown"
                  type="checkbox"
                  checked={isLimitedMode}
                  onChange={(e) => handleToggleUnknownTime(e.target.checked)}
                  className="h-4 w-4 rounded border-[#141311]/40 accent-[#070a24]"
                />
                <span>
                  Birth time unknown{" "}
                  <span className="font-normal text-[#4d4841]">
                    (switches to Limited Mode — never guesses Lagna)
                  </span>
                </span>
              </label>

              <button type="submit" className="btn-pill btn-pill-ink shrink-0">
                <Sparkles className="h-4 w-4 text-[#e8c987]" aria-hidden="true" />
                <span>Update Demo Chart</span>
              </button>
            </div>

            {isLimitedMode && (
              <div
                role="status"
                className="mt-4 flex items-start gap-3 rounded-xl border border-[#4b3b8f]/30 bg-[#ece9fb] p-3.5 text-xs leading-relaxed text-[#241957]"
              >
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#4b3b8f]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    Why Lagna &amp; house cusps are withheld in Limited Mode:
                  </p>
                  <p className="mt-0.5">
                    The Ascendant (Lagna) shifts roughly 1° every 4 minutes.
                    Without a verified birth time, Bhava rulers, 7th-house
                    marriage rules, and D9 Navamsha cannot be known—so Nakshatra
                    turns them off completely and evaluates only Moon-relative
                    cues (e.g. Saravali 33.23) rather than fabricating a chart.
                  </p>
                </div>
              </div>
            )}

            <p className="sr-only" aria-live="polite">
              {statusMessage}
            </p>
          </form>
        </div>

        {/* Main Two-Column Workspace: Left = Kundli SVG + House Detail | Right = 6-Step Chain + Cited Q&A */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Chart Plate + House Inspector */}
          <div className="space-y-5 lg:col-span-6">
            {/* Active Metadata & North/South Toggle */}
            <div className="rounded-2xl border border-[#141311]/14 bg-[#f7f4ef] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#141311]/10 pb-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                    Active Sample Profile
                  </p>
                  <h3 className="font-display mt-0.5 text-lg font-medium text-[#141311]">
                    {displayedLabel}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#4d4841] tabular-nums">
                    {displayedDate} · {displayedTime} · {displayedPlace}
                  </p>
                </div>

                {/* North / South Toggle */}
                <div
                  role="group"
                  aria-label="Kundli chart format"
                  className="inline-flex rounded-full border border-[#141311]/18 bg-[#efeae2] p-1"
                >
                  <button
                    type="button"
                    onClick={() => setChartStyle("north")}
                    aria-pressed={chartStyle === "north"}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      chartStyle === "north"
                        ? "bg-[#070a24] text-[#e8c987]"
                        : "text-[#141311] hover:text-[#6b4e16]"
                    }`}
                  >
                    North Indian
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartStyle("south")}
                    aria-pressed={chartStyle === "south"}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      chartStyle === "south"
                        ? "bg-[#070a24] text-[#e8c987]"
                        : "text-[#141311] hover:text-[#6b4e16]"
                    }`}
                  >
                    South Indian
                  </button>
                </div>
              </div>

              {/* Key Astronomical Readout Grid */}
              <dl className="mt-3.5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <dt className="font-medium text-[#4d4841]">Lagna</dt>
                  <dd className="mt-0.5 font-semibold text-[#141311]">
                    {activePreset.lagna}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#4d4841]">Chandra Rashi</dt>
                  <dd className="mt-0.5 font-semibold text-[#141311]">
                    {activePreset.chandraRashi}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#4d4841]">Nakshatra</dt>
                  <dd className="mt-0.5 font-semibold text-[#141311]">
                    {activePreset.nakshatra}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#4d4841]">System</dt>
                  <dd className="mt-0.5 font-semibold text-[#141311]">
                    {activePreset.birthMeta.ayanamsha}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Kundli SVG View */}
            {chartStyle === "north" ? (
              <NorthIndianChartSvg
                houses={activePreset.houses}
                lagna={activePreset.lagna}
                chandraRashi={activePreset.chandraRashi}
                isLimitedMode={isLimitedMode}
                selectedHouse={selectedHouseNum}
                highlightedHouses={highlightedHouses}
                onSelectHouse={setSelectedHouseNum}
                chartTitle={`North Indian Kundli — ${displayedLabel}`}
              />
            ) : (
              <SouthIndianChartSvg
                houses={activePreset.houses}
                lagna={activePreset.lagna}
                chandraRashi={activePreset.chandraRashi}
                isLimitedMode={isLimitedMode}
                selectedHouse={selectedHouseNum}
                highlightedHouses={highlightedHouses}
                onSelectHouse={setSelectedHouseNum}
                chartTitle={`South Indian Kundli — ${displayedLabel}`}
              />
            )}

            {/* Selected House Inspector Card */}
            <div
              aria-live="polite"
              className="rounded-xl border border-[#141311]/15 bg-[#f7f4ef] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass
                    className="h-4 w-4 text-[#6b4e16]"
                    aria-hidden="true"
                  />
                  <h4 className="font-display text-base font-medium text-[#141311]">
                    House {selectedHouseData.house} · {selectedHouseData.rashi}
                  </h4>
                </div>
                <span className="rounded-full border border-[#141311]/15 bg-[#efeae2] px-2.5 py-0.5 text-[11px] font-medium text-[#141311]">
                  Lord: {selectedHouseData.lord}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#4d4841]">
                {selectedHouseData.significance}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedHouseData.planets.length > 0 ? (
                  selectedHouseData.planets.map((planet) => (
                    <span
                      key={planet}
                      className="rounded-md border border-[#6b4e16]/30 bg-[#f7ecd6] px-2.5 py-1 text-xs font-medium text-[#141311]"
                    >
                      {planet}
                    </span>
                  ))
                ) : (
                  <span className="text-xs italic text-[#4d4841]">
                    No planets placed in this house in this sample.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: 6-Step Clickable Reasoning Chain + Cited Q&A */}
          <div className="space-y-6 lg:col-span-6">
            {/* 6-Step Reasoning Chain */}
            <div className="rounded-2xl border border-[#141311]/14 bg-[#f7f4ef] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141311]/10 pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                    6-Step Reasoning Chain
                  </p>
                  <p className="mt-0.5 text-xs text-[#4d4841]">
                    Click any step to highlight its houses on the Kundli and
                    inspect its source &amp; limits.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#4d4841] tabular-nums">
                  Step {activeStep.step} of {activePreset.reasoningChain.length}
                </span>
              </div>

              <ol
                aria-label="Six-step astrology reasoning chain"
                className="mt-4 space-y-2.5"
              >
                {activePreset.reasoningChain.map((step) => {
                  const isActive = step.step === activeStep.step;
                  const stepHouses = getHighlightedHousesForStep(
                    activePreset.id,
                    step.step
                  );
                  const stepRoleLabel = STAGE_LABEL_MAP[step.stage];

                  return (
                    <li key={step.step}>
                      <button
                        type="button"
                        onClick={() => handleStepClick(step.step)}
                        aria-expanded={isActive}
                        className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                          isActive
                            ? "border-[#070a24] bg-[#070a24] text-[#f7f4ef] shadow-md"
                            : "border-[#141311]/14 bg-[#efeae2]/65 text-[#141311] hover:border-[#6b4e16]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                                isActive
                                  ? "bg-[#e8c987] text-[#070a24]"
                                  : "border border-[#6b4e16]/40 bg-[#f7f4ef] text-[#6b4e16]"
                              }`}
                            >
                              {step.step}
                            </span>
                            <span
                              className={`text-[11px] font-semibold uppercase tracking-[0.1em] ${
                                isActive ? "text-[#e8c987]" : "text-[#6b4e16]"
                              }`}
                            >
                              {stepRoleLabel}
                            </span>
                          </div>

                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              isActive
                                ? "bg-[#0e1438] text-[#d8d2ff] border border-[#9a8cff]/40"
                                : "bg-white/80 text-[#4d4841] border border-[#141311]/12"
                            }`}
                          >
                            {step.stage} · {stepHouses.map((h) => `H${h}`).join(", ")}
                          </span>
                        </div>

                        <p
                          className={`mt-1.5 font-display text-base font-medium ${
                            isActive ? "text-[#f7f4ef]" : "text-[#141311]"
                          }`}
                        >
                          {step.title}
                        </p>

                        {isActive && (
                          <div className="mt-3 space-y-2.5 border-t border-[#e8c987]/20 pt-3 text-xs">
                            <div className="rounded-lg border border-[#e8c987]/20 bg-[#0e1438] px-3 py-2 font-mono text-[11px] text-[#e8c987]">
                              {step.technicalValue}
                            </div>
                            <p className="leading-relaxed text-[#efeae2]">
                              {step.plainExplanation}
                            </p>
                            <div className="flex flex-col gap-1.5 text-[11px] sm:flex-row sm:items-center sm:justify-between">
                              {step.citation && (
                                <span className="inline-flex items-center gap-1.5 text-[#d8d2ff]">
                                  <BookOpen
                                    className="h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{step.citation}</span>
                                </span>
                              )}
                              {step.limitNote && (
                                <span className="inline-flex items-center gap-1.5 text-[#e8c987]">
                                  <Info
                                    className="h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{step.limitNote}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Sample Cited Q&A Tabs & Cards */}
            <div className="rounded-2xl border border-[#141311]/14 bg-[#f7f4ef] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141311]/10 pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6b4e16]">
                    Cited Sample Q&amp;A
                  </p>
                  <p className="mt-0.5 text-xs text-[#4d4841]">
                    Confidence expressed in words only — never combined into
                    percentage predictions.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4d4841]">
                  <Scale className="h-3.5 w-3.5 text-[#6b4e16]" aria-hidden="true" />
                  <span>Book-cited</span>
                </span>
              </div>

              {/* Tabs */}
              <div
                role="tablist"
                aria-label="Sample questions for active chart"
                className="mt-4 flex flex-wrap gap-2"
              >
                {activePreset.sampleQuestions.map((qa, idx) => {
                  const selected = idx === safeQaIndex;
                  return (
                    <button
                      key={qa.id}
                      id={`qa-tab-${qa.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`qa-panel-${qa.id}`}
                      onClick={() => setActiveQaIndex(idx)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? "border-[#070a24] bg-[#070a24] text-[#e8c987]"
                          : "border-[#141311]/18 bg-[#efeae2] text-[#141311] hover:border-[#6b4e16]"
                      }`}
                    >
                      Question {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Active Q&A Tab Panel */}
              {activeQa && (
                <div
                  id={`qa-panel-${activeQa.id}`}
                  role="tabpanel"
                  aria-labelledby={`qa-tab-${activeQa.id}`}
                  className="mt-4 rounded-xl border border-[#141311]/12 bg-white p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                        CONFIDENCE_BADGE_STYLES[activeQa.confidenceLabel]
                          .badgeClass
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{activeQa.confidenceLabel}</span>
                    </span>

                    <div className="flex flex-wrap gap-1.5">
                      {activeQa.ruleIds.map((ruleId) => (
                        <span
                          key={ruleId}
                          className="rounded border border-[#141311]/15 bg-[#efeae2] px-2 py-0.5 font-mono text-[11px] font-medium text-[#141311]"
                        >
                          {ruleId}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="mt-1.5 text-[11px] text-[#4d4841]">
                    {
                      CONFIDENCE_BADGE_STYLES[activeQa.confidenceLabel]
                        .description
                    }
                  </p>

                  <h4 className="font-display mt-3 text-lg font-medium text-[#141311]">
                    “{activeQa.question}”
                  </h4>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#141311]">
                    {activeQa.shortAnswer}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-[#141311]/10 pt-3 text-xs">
                    <p className="flex items-start gap-2 text-[#141311]">
                      <BookOpen
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6b4e16]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold">Citation:</strong>{" "}
                        {activeQa.bookCitation}
                      </span>
                    </p>
                    <p className="flex items-start gap-2 text-[#4d4841]">
                      <Info
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6b4e16]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#141311]">
                          Honest limit:
                        </strong>{" "}
                        {activeQa.limitNote}
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default KundliDemoSection;
