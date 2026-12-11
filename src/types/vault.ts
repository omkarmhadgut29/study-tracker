export type RoadmapPhase =
  | "Phase 1: Foundations"
  | "Phase 2: Scale & HLD"
  | "Phase 3: Closing";

export type RoadmapStatus = "Not Started" | "In Progress" | "Completed";

export interface RoadmapWeekDTO {
  _id: string;
  weekNumber: number;
  phase: RoadmapPhase;
  startDate: string;
  endDate: string;
  dsaPatternFocus: string;
  backendSystemDesignFocus: string;
  sundayDeliverable: string;
  targetHours: number;
  loggedHours: number;
  status: RoadmapStatus;
  retrospective: {
    topWins: string[];
    blockers: string;
    revisionCarryOver: string;
  };
}

export interface DashboardSummaryDTO {
  kpis: {
    totalDsaSolved: number;
    difficultyBreakdown: {
      Easy: number;
      Medium: number;
      Hard: number;
    };
    pendingRevisionCount: number;
    pendingEngineeringRevisionCount: number;
    engineeringNotesCount: {
      total: number;
      LLD: number;
      HLD: number;
      CORE_STACK: number;
    };
    totalHoursLogged: number;
    targetTotalHours: number;
    week1CompletionPct: number;
  };
  weeklyHoursChart: Array<{
    week: string;
    weekNumber: number;
    targetHours: number;
    loggedHours: number;
  }>;
  patternCoverage: Array<{
    pattern: string;
    count: number;
  }>;
  roadmapWeeks: RoadmapWeekDTO[];
}

export type ScheduleCategory =
  | "DSA"
  | "LLD / Machine Coding"
  | "HLD"
  | "Core Stack"
  | "Resume & Career"
  | "Mock / Contest"
  | "Revision & Review";

export type ScheduleTaskStatus = "Pending" | "In Progress" | "Completed" | "Skipped";

export interface ScheduleTaskDTO {
  _id: string;
  weekNumber: number;
  date: string;
  dayName: string;
  timeWindow: string;
  category: ScheduleCategory;
  plannedHours: number;
  actualHours: number;
  exactTopic: string;
  actionItems: string;
  status: ScheduleTaskStatus;
  notes: string;
}

export type DsaDifficulty = "Easy" | "Medium" | "Hard";
export type DsaSolveStatus =
  | "Yes (Optimal)"
  | "Yes (Brute)"
  | "Needed Hint"
  | "Looked Up";

export interface DsaProblemDTO {
  _id: string;
  problemCode: string;
  title: string;
  problemUrl?: string;
  weekNumber: number;
  solvedDate: string;
  timeSlot: string;
  primaryPattern: string;
  subTags: string[];
  difficulty: DsaDifficulty;
  solveStatus: DsaSolveStatus;
  timeTakenMinutes: number;
  hoursSpent: number;
  timeComplexity: string;
  spaceComplexity: string;
  problemSummary: string;
  bruteForceIdea: string;
  triggerSignal: string;
  optimalMethodSteps: string;
  solutionCode: string;
  codeLanguage: string;
  mistakesAndPitfalls: string;
  followUpVariations: string;
  needsRevision: boolean;
  nextRevisionDate?: string | null;
  revisionCount: number;
}

export type EngineeringNoteType = "LLD" | "HLD" | "CORE_STACK";

export interface EngineeringNoteDTO {
  _id: string;
  noteType: EngineeringNoteType;
  weekNumber: number;
  title: string;
  stackPillar: string;
  githubRepoUrl?: string;
  oneMinuteSummary: string;
  requirementsOrScale: string;
  architectureAndPatterns: string;
  tradeOffsAndEdgeCases: string;
  codeOrDiagramSnippet: string;
  interviewQaCheck: Array<{
    question: string;
    answer: string;
  }>;
  needsRevision: boolean;
  updatedAt?: string;
}

export interface SkillCompetencyDTO {
  _id: string;
  pillarName: string;
  currentLevel: number;
  targetLevel: number;
  priority: "P0 - Critical" | "P1 - High" | "P2 - Medium";
  keyBenchmark: string;
  actionStatus: string;
  lastAuditedAt: string;
}

export type ApplicationChannel =
  | "Referral"
  | "LinkedIn"
  | "Career Portal"
  | "Recruiter";

export type ApplicationStage =
  | "Shortlisted"
  | "Applied"
  | "OA"
  | "Tech Round 1"
  | "LLD/HLD Round"
  | "HM Round"
  | "Offer"
  | "Rejected";

export interface CompanyApplicationDTO {
  _id: string;
  companyName: string;
  tierOrCtcBand: string;
  roleTitle: string;
  appliedDate: string;
  channel: ApplicationChannel;
  currentStage: ApplicationStage;
  feedbackAndNextStep: string;
  updatedAt?: string;
}

export type StarTheme =
  | "Ownership"
  | "Architecture"
  | "Incident/Debugging"
  | "Mentorship";

export interface StarStoryDTO {
  _id: string;
  title: string;
  theme: StarTheme;
  situation: string;
  task: string;
  action: string;
  resultMetrics: string;
  tags: string[];
}
