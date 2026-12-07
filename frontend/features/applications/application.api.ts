
import axiosInstance from "@/lib/axios";

import type {
  Application,
  ApplicationFilters,
  ApplyForJobPayload,
  ApplicationsResponse,
  UpdateApplicationStatusPayload,
} from "./application.types";

// Convert backend populated fields into the frontend structure.
function normalizeApplication(application: any): Application {
  return {
    ...application,
    job:
      typeof application.jobId === "object"
        ? application.jobId
        : undefined,

    candidate:
      typeof application.candidateId === "object"
        ? application.candidateId
        : undefined,

    resume:
      typeof application.resumeId === "object"
        ? application.resumeId
        : undefined,
  };
}

export const applicationApi = {
  // Candidate applies for a job.
  applyForJob: async (
    jobId: string,
    payload: ApplyForJobPayload
  ): Promise<Application> => {
    const { data } = await axiosInstance.post(
      `/applications/jobs/${jobId}`,
      payload
    );

    return normalizeApplication(data.data);
  },

  // Candidate views their own applications.
  getMyApplications: async (
    filters: ApplicationFilters = {}
  ): Promise<ApplicationsResponse> => {
    const { data } = await axiosInstance.get(
      "/applications/my-applications",
      { params: filters }
    );

    return {
      applications: data.data.map(normalizeApplication),
      pagination: data.pagination,
    };
  },

  // Recruiter/admin views applications.
  getApplications: async (
    filters: ApplicationFilters = {}
  ): Promise<ApplicationsResponse> => {
    const { data } = await axiosInstance.get(
      "/applications",
      { params: filters }
    );

    return {
      applications: data.data.map(normalizeApplication),
      pagination: data.pagination,
    };
  },

  // View one application.
  getApplication: async (
    id: string
  ): Promise<Application> => {
    const { data } = await axiosInstance.get(
      `/applications/${id}`
    );

    return normalizeApplication(data.data);
  },

  // Recruiter/admin updates application status.
  updateStatus: async (
    id: string,
    payload: UpdateApplicationStatusPayload
  ): Promise<Application> => {
    const { data } = await axiosInstance.patch(
      `/applications/${id}/status`,
      payload
    );

    return normalizeApplication(data.data);
  },

  // Candidate withdraws an application.
  withdrawApplication: async (
    id: string
  ): Promise<Application> => {
    const { data } = await axiosInstance.patch(
      `/applications/${id}/withdraw`
    );

    return normalizeApplication(data.data);
  },
};
