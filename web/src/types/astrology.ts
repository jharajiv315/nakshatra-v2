export type RuleArea = "marriage" | "career";

export type RuleResultTone = "Good" | "Neutral" | "Difficult" | "Mixed";

export type RuleUsageScope = "Yes" | "Careful";

export interface RuleRecord {
  id: string;
  area: RuleArea;
  ifCondition: string;
  thenEffect: string;
  result: RuleResultTone;
  useInApp: RuleUsageScope;
  book: string;
  verse: string;
  checkStatus: string;
  exceptionNote?: string | null;
  disagreementNote?: string | null;
  evidenceTier?: string;
}

export interface GrahaCardData {
  id: string;
  sanskritName: string;
  englishName: string;
  symbol?: string;
  nature: string;
  tattva: string;
  exaltedSign: string;
  debilitatedSign: string;
  ruledNakshatras: string[];
  drishti: string;
  careerSignifications: string[];
  marriageSignifications: string[];
  limitsCaveat: string;
}

export type ReasoningStage =
  | "Graha"
  | "Nakshatra"
  | "Bhava"
  | "Rule"
  | "Verse"
  | "Plain Answer";

export interface ReasoningStep {
  step: number;
  stage: ReasoningStage;
  title: string;
  technicalValue: string;
  plainExplanation: string;
  citation?: string;
  limitNote?: string;
}

export interface KundliHousePlacement {
  house: number;
  rashi: string;
  lord: string;
  planets: string[];
  significance: string;
}

export interface CitedQuestionAnswer {
  id: string;
  question: string;
  shortAnswer: string;
  bookCitation: string;
  ruleIds: string[];
  confidenceLabel: "Classical consensus" | "Single-text lead" | "Texts disagree";
  limitNote: string;
}

export interface KundliChartData {
  id: string;
  label: string;
  subtitle: string;
  isIllustrative: true;
  illustrativeNotice: string;
  birthMeta: {
    dateLabel: string;
    timeLabel: string;
    placeLabel: string;
    ayanamsha: string;
    houseSystem: string;
  };
  lagna: string;
  chandraRashi: string;
  nakshatra: string;
  activeDasha: string;
  houses: KundliHousePlacement[];
  reasoningChain: ReasoningStep[];
  sampleQuestions: CitedQuestionAnswer[];
}

export interface MarketStat {
  id: string;
  label: string;
  value: string;
  detail: string;
  source: string;
  isCompanyReported?: boolean;
  caveat?: string;
}

export interface TrustGapRow {
  id: string;
  dimension: string;
  marketGap: string;
  nakshatraFix: string;
  verificationMechanism: string;
}

export interface RoadmapPhase {
  id: string;
  phase: string;
  window: string;
  title: string;
  summary: string;
  deliverables: string[];
  exitGate: string;
}

export interface RevenueScenario {
  id: string;
  label: string;
  /** Explicitly flagged as an untested scenario model, never a forecast. */
  isScenarioOnly: true;
  untestedModel: true;
  monthlyPayingUsers: number;
  assumedMonthlySpendInr: number;
  annualGrossRevenueCr: number;
  estimatedContributionMarginPct: number;
  paybackWindowMonths: string;
  caveat: string;
}
