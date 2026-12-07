
export type JobStatus = "draft" | "published" | "closed";

export type EmploymentType =
  | "full-time"
  | "part-time"
  | "contract"
  | "internship"
  | "remote";

  export type ExperienceLevel =
  | "entry"
  | "junior"
  | "mid"
  | "senior"
  | "lead";

export type WorkplaceType = "onsite" | "remote" | "hybrid";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface JobSalary {
  min?: number;
  max?: number;
  currency: string;
}

export interface JobExperience {
  min: number;
  max?: number;
}

export interface Job {
  _id: string;
  title: string;
  description: string;
  company: string;
  location: string;

  employmentType: EmploymentType;
  workplaceType: WorkplaceType;

  salary?: JobSalary;
  experience: JobExperience;

  skills: string[];
  requirements: string[];
  responsibilities: string[];
  openings: number;

  applicationDeadline?: string;
  status: JobStatus;
  isFeatured: boolean;

  recruiterId: string;

  createdAt: string;
  updatedAt: string;

  experienceLevel: ExperienceLevel;
}

export interface JobFormData {
  title: string;
  description: string;
  company: string;
  location: string;

  employmentType: EmploymentType;
  workplaceType: WorkplaceType;

  salary: {
    min?: number;
    max?: number;
    currency: string;
  };

  experience: {
    min: number;
    max?: number;
  };

  skills: string[];
  requirements: string[];
  responsibilities: string[];

  openings: number;
  applicationDeadline?: string;
  status: JobStatus;

  experienceLevel: ExperienceLevel;
}

export interface JobFilters {
  page?: number;
  limit?: number;
  search?: string;
  location?: string;
  employmentType?: EmploymentType;
  workplaceType?: WorkplaceType;
  skill?: string;
  status?: JobStatus;
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  totalPages: number;
}

export interface JobResponse {
  job: Job;
}

export interface JobMessageResponse {
  message: string;
}
