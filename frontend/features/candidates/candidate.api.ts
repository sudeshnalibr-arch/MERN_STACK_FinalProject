
import axiosInstance from "@/lib/axios";

import type {
  CandidateFilters,
  CandidateMessageResponse,
  CandidateProfileData,
  CandidateProfileResponse,
  CandidatesResponse,
} from "./candidate.types";

// Create a candidate profile.
export async function createCandidateProfile(
  data: CandidateProfileData
): Promise<CandidateProfileResponse> {
  const response = await axiosInstance.post<CandidateProfileResponse>(
    "/candidates/profile",
    data
  );

  return response.data;
}

// Get the logged-in candidate's profile.
export async function getMyCandidateProfile(): Promise<CandidateProfileResponse> {
  const response = await axiosInstance.get<CandidateProfileResponse>(
    "/candidates/profile/me"
  );

  return response.data;
}

// Update the logged-in candidate's profile.
export async function updateCandidateProfile(
  data: CandidateProfileData
): Promise<CandidateProfileResponse> {
  const response = await axiosInstance.patch<CandidateProfileResponse>(
    "/candidates/profile/me",
    data
  );

  return response.data;
}

// Get candidates with search, filters and pagination.
export async function getCandidates(
  filters: CandidateFilters = {}
): Promise<CandidatesResponse> {
  const response = await axiosInstance.get<CandidatesResponse>(
    "/candidates",
    {
      params: filters,
    }
  );

  return response.data;
}

export async function getCandidateById(
  userId: string
): Promise<CandidateProfileResponse> {
  const response = await axiosInstance.get<CandidateProfileResponse>(
    `/candidates/${userId}`
  );

  return response.data;
}
