export type AnalyticsEventType =
  | "page_view"
  | "quiz_start"
  | "quiz_pass"
  | "quiz_fail"
  | "cross_sell_click"
  | "apply_click";

export interface AnalyticsEvent {
  id: string;
  sessionId: string;
  type: AnalyticsEventType;
  program: string;
  fromProgram?: string;
  questionId?: string;
  reason?: string;
  campaign?: string;
  source?: string;
  at: string; // ISO timestamp
}

export interface ProgramStats {
  slug: string;
  bank: string;
  name: string;
  entered: number;
  started: number;
  passed: number;
  applied: number;
  rejected: number;
  dropped: number;
  crossSellOut: number;
  crossSellIn: number;
  crossSellConverted: number;
  passRate: number; // passed / started (0-100)
  dropRate: number; // dropped / started (0-100)
  applyRate: number; // applied / passed (0-100)
}

export interface RejectionReasonStat {
  program: string;
  questionId: string;
  reason: string;
  count: number;
  share: number; // % of total rejections in current filter
}

export interface CrossSellFlow {
  fromProgram: string;
  toProgram: string;
  clicks: number;
  started: number;
  passed: number;
  conversionRate: number; // passed / clicks (0-100)
}

export interface CampaignStat {
  campaign: string;
  entered: number;
  started: number;
  passed: number;
  rejected: number;
  dropped: number;
  passRate: number;
}

export interface DailyPoint {
  date: string; // YYYY-MM-DD
  entered: number;
  started: number;
  passed: number;
  rejected: number;
}

export interface AnalyticsSummary {
  storageMode: "supabase" | "file" | "ephemeral";
  totalEvents: number;
  range: string;
  programFilter: string;
  totals: {
    entered: number;
    started: number;
    passed: number;
    applied: number;
    rejected: number;
    dropped: number;
    crossSellClicks: number;
    crossSellConverted: number;
    rejectedSessions: number;
    rejectedSessionsTriedAnother: number;
    crossSellRate: number; // % of rejected sessions that tried another program
    startRate: number;
    passRate: number;
    rejectRate: number;
    dropRate: number;
    applyRate: number;
  };
  byProgram: ProgramStats[];
  rejectionReasons: RejectionReasonStat[];
  crossSellFlows: CrossSellFlow[];
  campaigns: CampaignStat[];
  daily: DailyPoint[];
  recent: AnalyticsEvent[];
}
