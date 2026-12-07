export type FeedbackStatus = "submitted" | "draft";

export interface SkillRating {
  skill: string;
  rating: number;
  comment?: string;
}

export interface InterviewFeedback {
  _id: string;
  interviewId: string;
  roundId?: string;
  candidateId: string;
  interviewerId: string;

  overallRating: number;
  technicalRating: number;
  communicationRating: number;
  problemSolvingRating: number;

  skillRatings: SkillRating[];

  strengths: string[];
  weaknesses: string[];

  comments: string;
  recommendations: string;

  status: FeedbackStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitFeedbackData {
  roundId?: string;
  overallRating: number;
  technicalRating: number;
  communicationRating: number;
  problemSolvingRating: number;
  skillRatings: SkillRating[];
  strengths: string[];
  weaknesses: string[];
  comments: string;
  recommendations: string;
}

export interface FeedbackListResponse {
  feedback: InterviewFeedback[];
  total: number;
}