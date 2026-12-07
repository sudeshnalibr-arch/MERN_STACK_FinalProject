
export type FeedbackStatus = "draft" | "submitted";

export type CandidateVisibility = "private" | "released";

export type HiringRecommendation =
  | "strong-hire"
  | "hire"
  | "hold"
  | "reject";

export type UserRole =
  | "candidate"
  | "recruiter"
  | "interviewer"
  | "admin";

export interface FeedbackScores {
  technicalSkills: number;
  communicationSkills: number;
  problemSolving: number;
  confidence: number;
}

export interface InternalEvaluation {
  hiringRecommendation?: HiringRecommendation;
  recruiterNotes?: string;
  internalComments?: string;
}

export interface InterviewFeedback {
  _id: string;
  interviewId: string;
  interviewerId: string;

  scores: FeedbackScores;

  strengths: string;
  weaknesses: string;
  improvementSuggestions: string;

  overallScore: number;

  internalEvaluation: InternalEvaluation;

  status: FeedbackStatus;
  candidateVisibility: CandidateVisibility;

  submittedAt?: string | null;
  releasedAt?: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface InterviewFeedbackFormValues {
  interviewId: string;
  scores: FeedbackScores;
  strengths: string;
  weaknesses: string;
  improvementSuggestions: string;
  internalEvaluation?: InternalEvaluation;
}

export interface UpdateFeedbackValues {
  scores?: Partial<FeedbackScores>;
  strengths?: string;
  weaknesses?: string;
  improvementSuggestions?: string;
  internalEvaluation?: Partial<InternalEvaluation>;
}

export interface InterviewFeedbackReference {
  _id: string;
  title?: string;
  interviewType?: string;
  scheduledAt?: string;
}

export interface CandidateInterviewFeedback
  extends Omit<InterviewFeedback, "interviewId" | "interviewerId" | "internalEvaluation"> {
  interviewId: InterviewFeedbackReference;
}

export interface FeedbackApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface FeedbackListResponse {
  feedback: InterviewFeedback[];
}

export interface CandidateFeedbackListResponse {
  feedback: CandidateInterviewFeedback[];
}

export interface FeedbackParams {
  interviewId?: string;
  jobId?: string;
  feedbackId?: string;
}

export interface InterviewFeedbackInterviewReference {
  _id: string;
  title?: string;
  scheduledAt?: string;
  status?: string;
  candidateId?: string;
  jobId?: string;
}

export type InterviewerFeedbackRecord = Omit<
  InterviewFeedback,
  "interviewId"
> & {
  interviewId: string | InterviewFeedbackInterviewReference;
};

export interface FeedbackPersonReference {
  _id: string;
  name?: string;
  email?: string;
}

export interface RecruiterInterviewReference {
  _id: string;
  title?: string;
  scheduledAt?: string;
  status?: string;
  candidateId?: string | FeedbackPersonReference;
  jobId?: string;
}

export type RecruiterFeedbackRecord = Omit<
  InterviewFeedback,
  "interviewId" | "interviewerId"
> & {
  interviewId: string | RecruiterInterviewReference;
  interviewerId: string | FeedbackPersonReference;
};