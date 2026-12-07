export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedInUrl: string;
  githubUrl: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  fieldOfStudy: string;
  startYear: number | "" | undefined;
endYear: number | "" | undefined;
  description: string;
}

export interface ExperienceItem {
  jobTitle: string;
  company: string;
  location: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  technologies: string[];
  projectUrl: string;
  startDate: string;
  endDate: string;
}

export interface CertificationItem {
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialUrl: string;
}

export interface ResumeBuilderData {
  personalInfo: PersonalInfo;
  headline: string;
  summary: string;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
}

export interface CreateBuilderResumePayload {
  title: string;
  builderData: ResumeBuilderData;
}

export interface CreatedResume {
  _id: string;
  userId: string;
  source: "builder" | "upload";
  title: string;
  fileName: string;
  fileType: "pdf" | "doc" | "docx";
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBuilderResumeResponse {
  success: boolean;
  message: string;
  data: CreatedResume;
}

export interface ResumeDetails extends CreatedResume {
  builderData: ResumeBuilderData;
  fileUrl?: string | null;
  publicId?: string | null;
  fileSize?: number;
  extractedText?: string;
}