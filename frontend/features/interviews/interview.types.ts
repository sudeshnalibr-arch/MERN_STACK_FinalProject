
export type InterviewStatus =
  | "scheduled"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export type InterviewType =
  | "technical"
  | "hr"
  | "behavioral"
  | "coding"
  | "managerial"
  | "final";

export type InterviewMode =
  | "online"
  | "offline";

export type InterviewRoundStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface InterviewRound {
  _id?: string;
  title: string;
  description?: string;
  roundNumber: number;
  scheduledAt?: string;
  duration: number;
  interviewerId?: string;
  status: InterviewRoundStatus;
  feedback?: string;
  score?: number;
}

// export interface Interview {
//   _id: string;
//   applicationId?: string;
//   candidateId: string;
//   recruiterId: string;
//   title: string;
//   description?: string;
//   scheduledAt: string;
//   duration: number;
//   mode: InterviewMode;
//   meetingLink?: string;
//   location?: string;
//   status: InterviewStatus;
//   rounds: InterviewRound[];
//   createdAt: string;
//   updatedAt: string;
// }
export interface Interview {
  _id: string;

  applicationId: string;
  candidateId: string | InterviewPerson;
  interviewerId: string | InterviewPerson;
  createdBy: string;

  jobId: string | InterviewJob;

  title: string;
  interviewType: InterviewType;

  scheduledAt: string;
  duration: number;
  meetingLink?: string;
  notes?: string;
  officialMessage?: string;

  status: InterviewStatus;
  startedAt?: string | null;
  completedAt?: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface InterviewPerson {
  _id: string;
  name: string;
  email: string;
}

export interface InterviewJob {
  _id: string;
  title: string;
  company?: string;
}

export interface CreateInterviewData {
  applicationId: string;
  interviewerId: string;
  title: string;
  interviewType: InterviewType;
  scheduledAt: string;
  duration: number;
  meetingLink?: string;
  notes?: string;
}


export interface InterviewFilters {
  status?: InterviewStatus;
  interviewType?: InterviewType;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface InterviewListResponse {
  interviews: Interview[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AddInterviewRoundData {
  title: string;
  description?: string;
  roundNumber: number;
  scheduledAt?: string;
  duration: number;
  interviewerId?: string;
}

export interface InterviewFeedbackData {
  feedback: string;
  score: number;
}
