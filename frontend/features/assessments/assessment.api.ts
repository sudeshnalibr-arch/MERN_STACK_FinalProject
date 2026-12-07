
import axiosInstance from "@/lib/axios";

import type {
  Assessment,
  AssessmentFilters,
  AssessmentFormData,
  AssessmentListResponse,
  AssessmentResponse,
  StartAttemptResponse,
  SubmitAssessmentPayload,
  SubmitAssessmentResponse,
  AttemptsResponse,
  AttemptResultResponse,
  AssessmentResult,
} from "./assessment.types";

export const getAssessments = async (
  filters: AssessmentFilters = {}
): Promise<AssessmentListResponse> => {
  const { data } = await axiosInstance.get<AssessmentListResponse>(
    "/assessments",
    { params: filters }
  );

  return data;
};

export const getAssessment = async (
  id: string
): Promise<Assessment> => {
  const { data } = await axiosInstance.get<AssessmentResponse>(
    `/assessments/${id}`
  );

  console.log("Individual assessment API response:", data);
  
  return {
    ...data.data.assessment,
    questions: data.data.questions ?? [],
  };
};

export const createAssessment = async (
  payload: AssessmentFormData
): Promise<Assessment> => {
  const { data } = await axiosInstance.post<AssessmentResponse>(
    "/assessments",
    payload
  );

  return data.data.assessment;
};

export const updateAssessment = async (
  id: string,
  payload: Partial<AssessmentFormData>
): Promise<Assessment> => {
  const { data } = await axiosInstance.patch<AssessmentResponse>(
    `/assessments/${id}`,
    payload
  );

  return data.data.assessment;
};

export const deleteAssessment = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/assessments/${id}`);
};

export const startAssessment = async (
  id: string
): Promise<StartAttemptResponse["data"]> => {
  const { data } = await axiosInstance.post<StartAttemptResponse>(
    `/assessments/${id}/start`
  );

  return data.data;
};

export const submitAssessment = async (
  attemptId: string,
  payload: SubmitAssessmentPayload
): Promise<SubmitAssessmentResponse["data"]> => {
  const { data } = await axiosInstance.post<SubmitAssessmentResponse>(
    `/assessments/attempts/${attemptId}/submit`,
    payload
  );

  return data.data;
};

export const getMyAssessmentAttempts = async (
  page = 1,
  limit = 10
): Promise<AttemptsResponse> => {
  const { data } = await axiosInstance.get<AttemptsResponse>(
    "/assessments/attempts/my-attempts",
    { params: { page, limit } }
  );

  return data;
};

export const getAssessmentAttemptResult = async (
  attemptId: string,
): Promise<AssessmentResult> => {
  const { data } = await axiosInstance.get<AttemptResultResponse>(
    `/assessments/attempts/${attemptId}/result`,
  );

  return data.data;
};