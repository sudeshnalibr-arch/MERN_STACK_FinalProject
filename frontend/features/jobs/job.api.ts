
import axiosInstance from "@/lib/axios";

import type {
  Job,
  JobFilters,
  JobFormData,
  JobMessageResponse,
  JobResponse,
  JobsResponse,
  ApiResponse,
} from "./job.types";

export const jobApi = {
  // Get jobs with filters and pagination
  // getJobs: async (
  //   filters: JobFilters = {}
  // ): Promise<JobsResponse> => {
  //   const { data } = await axiosInstance.get<JobsResponse>(
  //     "/jobs",
  //     {
  //       params: filters,
  //     }
  //   );

  //   return data;
  // },

  // Get a single job
  // getJob: async (id: string): Promise<Job> => {
  //   const { data } = await axiosInstance.get<JobResponse>(
  //     `/jobs/${id}`
  //   );

  //   return data.data;
  // },

  getJob: async (id: string): Promise<Job> => {
  const { data } = await axiosInstance.get(`/jobs/${id}`);
  return data.data;
},

getJobs: async (
  filters: JobFilters = {}
): Promise<JobsResponse> => {
  const { data } = await axiosInstance.get("/jobs", {
    params: filters,
  });

  return {
    jobs: data.data,
    total: data.pagination.totalJobs,
    page: data.pagination.currentPage,
    totalPages: data.pagination.totalPages,
  };
},

  // Get featured jobs
  getFeaturedJobs: async (): Promise<Job[]> => {
    const { data } = await axiosInstance.get<JobsResponse>(
      "/jobs",
      {
        params: {
          isFeatured: true,
          status: "published",
          limit: 6,
        },
      }
    );

    return data.jobs;
  },

  // Create a job
  createJob: async (
    payload: JobFormData
  ): Promise<Job> => {
    const { data } = await axiosInstance.post<ApiResponse<Job>>(
      "/jobs",
      payload
    );

    return data.data;
  },

  // Update a job
 updateJob: async (
  id: string,
  payload: Partial<JobFormData>
): Promise<Job> => {
  const { data } = await axiosInstance.patch(`/jobs/${id}`, payload);

  return data.data;
},

  // Delete a job
  deleteJob: async (
    id: string
  ): Promise<JobMessageResponse> => {
    const { data } =
      await axiosInstance.delete<JobMessageResponse>(
        `/jobs/${id}`
      );

    return data;
  },

  // get a job
  getMyJobs: async (
  filters: JobFilters = {}
): Promise<JobsResponse> => {
  const { data } = await axiosInstance.get("/jobs/my-jobs", {
    params: filters,
  });

  return {
    jobs: data.data,
    total: data.pagination.totalJobs,
    page: data.pagination.currentPage,
    totalPages: data.pagination.totalPages,
  };
},
};
