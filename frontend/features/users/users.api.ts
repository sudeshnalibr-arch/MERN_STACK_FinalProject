
import axiosInstance from "@/lib/axios";

import type {
  MessageResponse,
  UpdateProfileData,
  UserFilters,
  UserResponse,
  UsersResponse,
} from "./users.types";

interface UsersApiResponse {
  success: boolean;
  message: string;
  data: UsersResponse["users"];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Get all users.
export async function getUsers(
  filters: UserFilters = {}
): Promise<UsersResponse> {
  const response = await axiosInstance.get<UsersApiResponse>("/users", {
    params: filters,
  });

  // Convert backend response into the frontend format.
  return {
    users: response.data.data,
    total: response.data.pagination.total,
    page: response.data.pagination.page,
    totalPages: response.data.pagination.totalPages,
  };
}

// Get one user by ID.
export async function getUser(
  userId: string
): Promise<UserResponse> {
  const response = await axiosInstance.get<UserResponse>(
    `/users/${userId}`
  );

  return response.data;
}

// Update the logged-in user's profile.
export async function updateProfile(
  data: UpdateProfileData
): Promise<UserResponse> {
  const response = await axiosInstance.patch<UserResponse>(
    "/users/profile",
    data
  );

  return response.data;
}

// Upload the logged-in user's avatar.
export async function uploadAvatar(
  file: File
): Promise<UserResponse> {
  const formData = new FormData();

  formData.append("avatar", file);

  const response = await axiosInstance.post<UserResponse>(
    "/users/avatar",
    formData
  );

  return response.data;
}

// Delete a user by ID.
export async function deleteUser(
  userId: string
): Promise<MessageResponse> {
  const response = await axiosInstance.delete<MessageResponse>(
    `/users/${userId}`
  );

  return response.data;
}
