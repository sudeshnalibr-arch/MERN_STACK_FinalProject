
export type ApplicationStatus =
  | "applied"
  | "reviewing"
  | "shortlisted"
  | "interview"
  | "accepted"
  | "rejected"
  | "withdrawn";

export interface CandidateDetails {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
}

export interface ResumeDetails {
  _id: string;
  fileName: string;
  fileUrl: string | null;
  format?: string;
}

export interface JobDetails {
  _id: string;
  title: string;
  company: string;
  location: string;
  employmentType?: string;
}

export interface Application {
  _id: string;

  jobId: string | JobDetails;
  candidateId: string | CandidateDetails;
  resumeId?: string | ResumeDetails | null;

  // Normalized frontend fields
  job?: JobDetails;
  candidate?: CandidateDetails;
  resume?: ResumeDetails | null;

  coverLetter?: string;
  status: ApplicationStatus;

  appliedAt?: string;
  recruiterNotes?: string;

  createdAt: string;
  updatedAt: string;
}

export interface ApplyForJobPayload {
  resumeId?: string;
  coverLetter?: string;
}

export interface UpdateApplicationStatusPayload {
  status: ApplicationStatus;
  recruiterNotes?: string;
}

export interface ApplicationFilters {
  page?: number;
  limit?: number;
  status?: ApplicationStatus;
  jobId?: string;
  search?: string;
}

export interface ApplicationsResponse {
  applications: Application[];
  pagination: {
    totalApplications: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}
