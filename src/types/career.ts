export type DimensionKey =
  | "systems"
  | "product"
  | "analytics"
  | "leadership"
  | "craft";

export type DimensionsMap = Record<DimensionKey, number>;

export interface SkillEntry {
  name: string;
  level: number; // 1 to 5
  category: "engineering" | "ai_data" | "product" | "leadership" | "design";
}

export interface CareerProfile {
  id: string;
  fullName: string;
  headline: string;
  currentRole: string;
  yearsExperience: number;
  locationPref: string;
  targetCompensation: string;
  resumeText: string;
  skills: SkillEntry[];
  dimensions: DimensionsMap;
  workValues: string[];
  updatedAt: string;
}

export interface SkillGapItem {
  skill: string;
  currentLevel: number;
  requiredLevel: number;
  priority: "critical" | "high" | "moderate";
}

export interface CareerMatch {
  id: string;
  profileId: string;
  roleSlug: string;
  roleTitle: string;
  category: string;
  matchScore: number;
  readinessWeeks: number;
  salaryRange: string;
  demandSignal: "Surging" | "High" | "Steady";
  matchedSkills: string[];
  gapSkills: SkillGapItem[];
  targetDimensions: DimensionsMap;
  rationale: string;
  isTarget: boolean;
  createdAt: string;
}

export type MilestoneStatus = "todo" | "in_progress" | "done";

export interface RoadmapMilestone {
  id: string;
  roadmapId: string;
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  description: string;
  deliverable: string;
  resourceTitle: string;
  resourceUrl: string;
  estimatedHours: number;
  status: MilestoneStatus;
  sortOrder: number;
}

export interface CareerRoadmap {
  id: string;
  profileId: string;
  roleSlug: string;
  roleTitle: string;
  totalHours: number;
  milestones: RoadmapMilestone[];
  createdAt: string;
}

export type MentorMode =
  | "strategy"
  | "resume"
  | "negotiation"
  | "interview";

export interface MentorStructuredCard {
  label: string;
  headline: string;
  bullets: string[];
  nextAction?: string;
}

export interface MentorMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  structured?: MentorStructuredCard | null;
  createdAt: string;
}

export interface MentorSession {
  id: string;
  profileId: string;
  title: string;
  mode: MentorMode;
  updatedAt: string;
  messages: MentorMessage[];
}

export interface InterviewFeedback {
  starScores: {
    situation: number;
    task: number;
    action: number;
    result: number;
  };
  strengths: string[];
  improvements: string[];
  upgradedExample: string;
}

export interface MockInterviewRecord {
  id: string;
  profileId: string;
  roleTitle: string;
  question: string;
  category: "Behavioral" | "Architecture" | "Product Sense" | "Leadership";
  userAnswer: string;
  score: number;
  feedback: InterviewFeedback;
  createdAt: string;
}

export interface WorkspaceBootstrap {
  profile: CareerProfile;
  matches: CareerMatch[];
  activeRoadmap: CareerRoadmap | null;
  mentorSession: MentorSession;
  interviews: MockInterviewRecord[];
  llmConfigured: boolean;
}
