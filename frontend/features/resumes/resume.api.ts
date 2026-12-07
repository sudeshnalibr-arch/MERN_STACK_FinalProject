
import axiosInstance from "@/lib/axios";

import type {
  Resume,
  ResumeListResponse,
  ResumeMessageResponse,
} from "./resume.types";

// Backend response interfaces

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ResumeListData {
  resumes: Resume[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface GetResumesApiResponse {
  success: boolean;
  message: string;
  data: Resume[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const resumeApi = {

   getMyResumes: async (): Promise<ResumeListResponse> => {
    const response =
      await axiosInstance.get<GetResumesApiResponse>("/resumes");

    return {
      success: response.data.success,
      message: response.data.message,
      resumes: response.data.data,
      pagination: response.data.pagination,
    };
  },
  // -----------------------------------------
  // Upload a resume
  // -----------------------------------------

  uploadResume: async (file: File): Promise<Resume> => {
    const formData = new FormData();

    formData.append("resume", file);

    const { data } = await axiosInstance.post<
      ApiResponse<Resume>
    >("/resumes", formData);

    return data.data;
  },

  // -----------------------------------------
  // Get logged-in user's resumes
  // -----------------------------------------

  // getMyResumes: async (): Promise<ResumeListResponse> => {
  //   const { data } = await axiosInstance.get<
  //     ApiResponse<ResumeListData>
  //   >("/resumes");

  //   return {
  //     success: data.success,
  //     message: data.message,
  //     ...data.data,
  //   } as ResumeListResponse;
  // },

  // -----------------------------------------
  // Get one resume by ID
  // -----------------------------------------

  getResumeById: async (resumeId: string): Promise<Resume> => {
    const { data } = await axiosInstance.get<
      ApiResponse<Resume>
    >(`/resumes/${resumeId}`);

    return data.data;
  },

  // -----------------------------------------
  // Delete a resume
  // -----------------------------------------

  deleteResume: async (
    resumeId: string
  ): Promise<ResumeMessageResponse> => {
    const { data } =
      await axiosInstance.delete<ResumeMessageResponse>(
        `/resumes/${resumeId}`
      );

    return data;
  },
};
