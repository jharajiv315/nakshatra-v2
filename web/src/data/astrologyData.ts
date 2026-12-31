import rulesJson from "@rules/rules.json";
import grahasJson from "@rules/grahas.json";
import researchJson from "@rules/research_data.json";
import type {
  CitedQuestionAnswer,
  GrahaCardData,
  KundliChartData,
  KundliHousePlacement,
  MarketStat,
  ReasoningStage,
  ReasoningStep,
  RevenueScenario,
  RoadmapPhase,
  RuleArea,
  RuleRecord,
  RuleResultTone,
  RuleUsageScope,
  TrustGapRow,
} from "@/types/astrology";

export interface BookCountBreakdown {
  marriage: number;
  career: number;
  total: number;
}

export interface RulesMetadata {
  title: string;
  attribution: string;
  sourceFile: string;
  sourceDate: string;
  knowledgeBaseAuditSource: string;
  totalRules: number;
  astrologerApprovedCount: number;
  astrologerApprovalSharePct: number;
  approvalGateNote: string;
  sourceLicenseNote: string;
  epistemicFraming: string;
  countsByArea: Record<RuleArea, number>;
  countsByBook: Record<string, BookCountBreakdown>;
  countsByResult: Record<RuleResultTone, BookCountBreakdown>;
  countsByUseInApp: Record<RuleUsageScope, BookCountBreakdown>;
  countsByCheckStatus: Record<string, BookCountBreakdown>;
  secondSourceAuditCounts: {
    agrees: number;
    differsOrNeedsEditionNote: number;
    notChecked: number;
    total: number;
    note: string;
  };
}

export interface BookDisagreementItem {
  condition: string;
  oneBookSays: string;
  oneBookVerse: string;
  otherBookSays: string;
  otherBookVerse: string;
  suggestedHandling: string;
}

export interface ExcludedTopicItem {
  book: string;
  verses: string;
  whatTheySay: string;
  whyLeftOut: string;
}

export interface GlossaryEntry {
  term: string;
  simpleMeaning: string;
}

export interface FullRuleRecord extends RuleRecord {
  topic: string;
  rawCheckColumn: string;
  astrologerApproved: boolean;
  kbAuditStatus: string;
  notes: string | null;
  comment: string | null;
}

export interface RulesDataset {
  metadata: RulesMetadata;
  booksDisagree: BookDisagreementItem[];
  excludedTopics: ExcludedTopicItem[];
  permanentExclusions: string[];
  glossary: GlossaryEntry[];
  rules: FullRuleRecord[];
}

export interface FullGrahaCardData extends GrahaCardData {
  ownSigns: string[];
  vimshottariYears: number;
  combustionLimit: string;
  sources: string[];
}

export interface GrahasDataset {
  metadata: {
    title: string;
    attribution: string;
    epistemicFraming: string;
    totalGrahas: number;
    sources: string[];
  };
  grahas: FullGrahaCardData[];
}

export interface UnitEconomicsNotes {
  sampleCostPerInstallInr: number;
  assumedPaidConversionPct: number;
  impliedPaidInstallCacInr: number;
  targetCacRangeInr: string;
  suggestedAiCostPerAnswerInr: number;
  aiMixNote: string;
  growthThesis: string;
}

export interface ProjectCredits {
  meetingDate: string;
  organization: string;
  momAttendees: string[];
  keyRoles: Array<{
    name: string;
    contribution: string;
  }>;
  decisionsFromMoM: string[];
}

export interface SafetyAndGovernance {
  epistemicDisclaimer: string;
  ageAndDpdpCompliance: {
    adultGate: string;
    dpdpAct: string;
  };
  helplineSignpost: {
    name: string;
    number: string;
    tollFreeAlternate: string;
    whenShown: string;
  };
  eightProjectRules: string[];
}

export interface ResearchDataset {
  metadata: {
    title: string;
    date: string;
    attribution: string;
    epistemicNote: string;
  };
  marketStats: MarketStat[];
  trustGaps: TrustGapRow[];
  kundliPresets: KundliChartData[];
  roadmapPhases: RoadmapPhase[];
  revenueScenarios: RevenueScenario[];
  unitEconomicsNotes: UnitEconomicsNotes;
  credits: ProjectCredits;
  safetyAndGovernance: SafetyAndGovernance;
}

export const rulesData = rulesJson as RulesDataset;
export const grahasData = grahasJson as GrahasDataset;
export const researchData = researchJson as ResearchDataset;

export const rulesMetadata: RulesMetadata = rulesData.metadata;
export const allRules: FullRuleRecord[] = rulesData.rules;
export const booksDisagree: BookDisagreementItem[] = rulesData.booksDisagree;
export const excludedTopics: ExcludedTopicItem[] = rulesData.excludedTopics;
export const permanentExclusions: string[] = rulesData.permanentExclusions;
export const astrologyGlossary: GlossaryEntry[] = rulesData.glossary;

export const grahasMetadata = grahasData.metadata;
export const allGrahas: FullGrahaCardData[] = grahasData.grahas;

export const marketStats: MarketStat[] = researchData.marketStats;
export const trustGaps: TrustGapRow[] = researchData.trustGaps;
export const kundliPresets: KundliChartData[] = researchData.kundliPresets;
export const roadmapPhases: RoadmapPhase[] = researchData.roadmapPhases;
export const revenueScenarios: RevenueScenario[] = researchData.revenueScenarios;
export const unitEconomicsNotes: UnitEconomicsNotes = researchData.unitEconomicsNotes;
export const projectCredits: ProjectCredits = researchData.credits;
export const safetyAndGovernance: SafetyAndGovernance = researchData.safetyAndGovernance;

export const DEFAULT_KUNDLI_PRESET_ID = "preset-pune-1991";
export const UNKNOWN_TIME_PRESET_ID = "preset-unknown-time";

export interface RashiDefinition {
  number: number;
  english: string;
  sanskrit: string;
  short: string;
  lord: string;
}

export const RASHI_DEFINITIONS: readonly RashiDefinition[] = [
  { number: 1, english: "Aries", sanskrit: "Mesha", short: "Ar", lord: "Mars" },
  { number: 2, english: "Taurus", sanskrit: "Vrishabha", short: "Ta", lord: "Venus" },
  { number: 3, english: "Gemini", sanskrit: "Mithuna", short: "Ge", lord: "Mercury" },
  { number: 4, english: "Cancer", sanskrit: "Karka", short: "Cn", lord: "Moon" },
  { number: 5, english: "Leo", sanskrit: "Simha", short: "Le", lord: "Sun" },
  { number: 6, english: "Virgo", sanskrit: "Kanya", short: "Vi", lord: "Mercury" },
  { number: 7, english: "Libra", sanskrit: "Tula", short: "Li", lord: "Venus" },
  { number: 8, english: "Scorpio", sanskrit: "Vrishchika", short: "Sc", lord: "Mars" },
  { number: 9, english: "Sagittarius", sanskrit: "Dhanu", short: "Sg", lord: "Jupiter" },
  { number: 10, english: "Capricorn", sanskrit: "Makara", short: "Cp", lord: "Saturn" },
  { number: 11, english: "Aquarius", sanskrit: "Kumbha", short: "Aq", lord: "Saturn" },
  { number: 12, english: "Pisces", sanskrit: "Meena", short: "Pi", lord: "Jupiter" },
] as const;

export function getRashiInfo(rashiName: string): RashiDefinition | null {
  const normalized = rashiName.trim().toLowerCase();
  return (
    RASHI_DEFINITIONS.find(
      (r) =>
        normalized.startsWith(r.english.toLowerCase()) ||
        normalized.includes(r.sanskrit.toLowerCase())
    ) ?? null
  );
}

export interface FormattedPlanetToken {
  short: string;
  sanskritShort: string;
  statusFlag: string;
  fullText: string;
}

const PLANET_TOKEN_MAP: Array<{
  match: string;
  short: string;
  sanskritShort: string;
}> = [
  { match: "sun", short: "Su", sanskritShort: "Sy" },
  { match: "moon", short: "Mo", sanskritShort: "Ch" },
  { match: "mars", short: "Ma", sanskritShort: "Mg" },
  { match: "mercury", short: "Me", sanskritShort: "Bu" },
  { match: "jupiter", short: "Ju", sanskritShort: "Gu" },
  { match: "venus", short: "Ve", sanskritShort: "Sk" },
  { match: "saturn", short: "Sa", sanskritShort: "Sn" },
  { match: "rahu", short: "Ra", sanskritShort: "Ra" },
  { match: "ketu", short: "Ke", sanskritShort: "Ke" },
];

export function formatPlanetToken(raw: string): FormattedPlanetToken {
  const lower = raw.toLowerCase();

  if (lower.includes("10th from moon")) {
    return {
      short: "Me+Ve*",
      sanskritShort: "Bu+Sk*",
      statusFlag: "Moon-10th",
      fullText: raw,
    };
  }

  const matched = PLANET_TOKEN_MAP.find((entry) => lower.includes(entry.match));
  const flags: string[] = [];
  if (lower.includes("exalted")) flags.push("Ex");
  if (lower.includes("debilitated")) flags.push("Db");
  if (lower.includes("own sign")) flags.push("Own");
  if (lower.includes("retrograde")) flags.push("R");
  if (lower.includes("combust")) flags.push("C");
  if (lower.includes("aspecting")) flags.push("Asp");

  const statusFlag = flags.length > 0 ? `(${flags.join(",")})` : "";

  return {
    short: matched ? matched.short : raw.slice(0, 3),
    sanskritShort: matched ? matched.sanskritShort : raw.slice(0, 3),
    statusFlag,
    fullText: raw,
  };
}

export function getHighlightedHousesForStep(
  presetId: string,
  stepNumber: number
): number[] {
  if (presetId === "preset-pune-1991") {
    switch (stepNumber) {
      case 1:
        return [1, 2, 5, 7, 8];
      case 2:
        return [5, 2];
      case 3:
        return [1, 2, 7, 10];
      case 4:
        return [2, 5, 8, 9, 10];
      case 5:
        return [2, 7];
      case 6:
      default:
        return [1, 2, 7, 10];
    }
  }

  if (presetId === "preset-cancer-exception") {
    switch (stepNumber) {
      case 1:
        return [7, 10];
      case 2:
        return [5, 7];
      case 3:
        return [5, 7];
      case 4:
        return [7];
      case 5:
        return [7, 10];
      case 6:
      default:
        return [5, 7, 10];
    }
  }

  if (presetId === "preset-unknown-time") {
    switch (stepNumber) {
      case 1:
        return [1, 7];
      case 2:
        return [10];
      case 3:
        return [1, 7, 10];
      case 4:
      case 5:
      case 6:
      default:
        return [10, 7];
    }
  }

  return [1];
}

export type {
  CitedQuestionAnswer,
  GrahaCardData,
  KundliChartData,
  KundliHousePlacement,
  MarketStat,
  ReasoningStage,
  ReasoningStep,
  RevenueScenario,
  RoadmapPhase,
  RuleArea,
  RuleRecord,
  RuleResultTone,
  RuleUsageScope,
  TrustGapRow,
};
