
export type AIInterviewStatus =
  | "created"
  | "in_progress"
  | "completed"
  | "cancelled";

export type AIInterviewType =
  | "technical"
  | "behavioral"
  | "mixed";

export type AIDifficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

export interface AIInterviewSettings {
  jobRole: string;
  experienceLevel: string;
  interviewType: AIInterviewType;
  difficulty: AIDifficulty;
  duration: number;
  skills: string[];
}

export interface AIInterviewQuestion {
  _id: string;
  questionText: string;
  questionType: string;
  expectedTopics?: string[];
  order: number;
}

export interface AIAnswerEvaluation {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface AIInterviewAnswer {
  questionId: string;
  answer: string;
  evaluation?: AIAnswerEvaluation;
}

export interface AIFeedbackReport {
  overallScore: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  communicationScore?: number;
  technicalScore?: number;
}

export interface AIInterview {
  _id: string;
  userId: string;
  settings: AIInterviewSettings;
  status: AIInterviewStatus;
  questions: AIInterviewQuestion[];
  answers: AIInterviewAnswer[];
  feedback?: AIFeedbackReport;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface StartAIInterviewData {
  settings: AIInterviewSettings;
}

export interface SubmitAIAnswerData {
  questionId: string;
  answer: string;
}

export interface AIInterviewListResponse {
  interviews: AIInterview[];
  total: number;
  page: number;
  totalPages: number;
}
