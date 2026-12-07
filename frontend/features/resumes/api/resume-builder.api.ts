import axiosInstance from "@/lib/axios";

import type {
  CreateBuilderResumePayload,
  CreateBuilderResumeResponse,
  CreatedResume,
} from "../types/resume-builder.types";

export const resumeBuilderApi = {
  createResume: async (
    payload: CreateBuilderResumePayload
  ): Promise<CreatedResume> => {
    const { data } =
      await axiosInstance.post<CreateBuilderResumeResponse>(
        "/resumes/builder",
        payload
      );

    return data.data;
  },

  updateResume: async (
    resumeId: string,
    payload: CreateBuilderResumePayload
  ): Promise<CreatedResume> => {
    const { data } =
      await axiosInstance.patch<CreateBuilderResumeResponse>(
        `/resumes/builder/${resumeId}`,
        payload
      );

    return data.data;
  },
};