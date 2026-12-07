
export type ExperienceLevel =
  | "fresher"
  | "junior"
  | "mid"
  | "senior";

export type MockInterviewDifficulty =
  | "easy"
  | "medium"
  | "hard";

export type MockInterviewQuestionType =
  | "technical"
  | "behavioral"
  | "mixed";

export type MockInterviewStatus =
  | "scheduled"
  | "in-progress"
  | "completed"
  | "cancelled";

// Create session payload
export interface CreateMockInterviewPayload {
  role: string;
  experienceLevel: ExperienceLevel;
  difficulty: MockInterviewDifficulty;
  questionType: MockInterviewQuestionType;
  totalQuestions: number;
}

// Main mock interview session
export interface MockInterview {
  _id: string;
  userId: string;
  role: string;
  experienceLevel: ExperienceLevel;
  difficulty: MockInterviewDifficulty;
  questionType: MockInterviewQuestionType;
  totalQuestions: number;
  status: MockInterviewStatus;
  startedAt: string | null;
  completedAt: string | null;
  duration: number;
  overallScore: number | null;
  overallFeedback: string;
  createdAt: string;
  updatedAt: string;
}

// Interview question model
export interface InterviewQuestionData {
  _id: string;
  mockInterviewId: string;
  question: string;
  type: MockInterviewQuestionType;
  difficulty: MockInterviewDifficulty;
  expectedAnswer?: string;
  order: number;
  hints: string[];
  createdBy?: string;
  isAIGenerated: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Interview response feedback
export interface InterviewResponseFeedback {
  correctness: string;
  technicalAccuracy: string;
  clarity: string;
  completeness: string;
  suggestedAnswer: string;
}

// Candidate's answer
export interface InterviewResponse {
  _id: string;
  mockInterviewId: string;
  questionId: string;
  userId: string;
  answer: string;
  score: number | null;
  feedback: InterviewResponseFeedback;
  strengths: string[];
  improvements: string[];
  answeredAt: string;
  createdAt?: string;
  updatedAt?: string;
}

// Payload for submitting an answer
export interface SubmitAnswerPayload {
  answer: string;
}

// List filters
export interface MockInterviewFilters {
  page?: number;
  limit?: number;
  status?: MockInterviewStatus;
  experienceLevel?: ExperienceLevel;
  difficulty?: MockInterviewDifficulty;
  questionType?: MockInterviewQuestionType;
}

// Pagination
export interface MockInterviewPagination {
  totalSessions: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

// List response
export interface MockInterviewListResponse {
  sessions: MockInterview[];
  pagination: MockInterviewPagination;
}

// API responses
export interface MockInterviewApiResponse {
  success: boolean;
  message: string;
  data: MockInterview;
}

export interface MockInterviewListApiResponse {
  success: boolean;
  message: string;
  data: MockInterview[];
  pagination: MockInterviewPagination;
}

export interface InterviewQuestionApiResponse {
  success: boolean;
  message: string;
  data: InterviewQuestionData;
}

export interface InterviewQuestionsApiResponse {
  success: boolean;
  message: string;
  data: InterviewQuestionData[];
}

export interface InterviewResponseApiResponse {
  success: boolean;
  message: string;
  data: InterviewResponse;
}

export interface InterviewResponsesApiResponse {
  success: boolean;
  message: string;
  data: InterviewResponse[];
}

export interface InterviewAnswer {
  questionId: string;
  answer: string;
  answeredAt?: string;
}

export interface SubmitAnswerPayload {
  questionId: string;
  answer: string;
}

export interface InterviewResponse {
  _id: string;
  mockInterviewId: string;
  questionId: string;
  userId: string;
  answer: string;
  score: number | null;
  feedback: {
    correctness: string;
    technicalAccuracy: string;
    clarity: string;
    completeness: string;
    suggestedAnswer: string;
  };
  strengths: string[];
  improvements: string[];
  answeredAt: string;
}