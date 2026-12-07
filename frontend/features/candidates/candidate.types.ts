
export interface Education {
  degree: string;
  institution: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
}

export interface CandidateProfile {
  _id: string;
  userId: string;

  headline: string;
  summary: string;

  skills: string[];
  experienceYears: number;

  education: Education[];

  currentLocation: string;
  preferredJobRoles: string[];

  portfolioUrl?: string;
  linkedInUrl?: string;
  githubUrl?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface CandidateProfileData {
  headline: string;
  summary: string;
  skills: string[];
  experienceYears: number;
  education: Education[];
  currentLocation: string;
  preferredJobRoles: string[];
  portfolioUrl?: string;
  linkedInUrl?: string;
  githubUrl?: string;
}

// A candidate record may include populated User information.
export interface CandidateListItem {
  userId: string;
  profile: CandidateProfile;
  user: {
    _id: string;
    name: string;
    email: string;
    profileImage?: string;
    role: "candidate";
    isActive: boolean;
  };
}

export interface CandidateFilters {
  page?: number;
  limit?: number;
  search?: string;
  skill?: string;
  location?: string;
}

export interface CandidateUser {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  phone?: string;
  role: "candidate";
  createdAt?: string;
}
export interface CandidateProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: CandidateUser;
    profile: CandidateProfile | null;
  };
}

export interface CandidatesResponse {
  candidates: CandidateListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CandidateMessageResponse {
  message: string;
}

export interface CandidatesResponse {
  candidates: CandidateListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CandidateMessageResponse {
  message: string;
}
