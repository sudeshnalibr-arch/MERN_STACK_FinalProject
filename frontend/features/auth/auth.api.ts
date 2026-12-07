
import axiosInstance from "@/lib/axios";
import { API_ENDPOINTS } from "@/lib/constants";

import type {
  AuthResponse,
  AuthUser,
  CurrentUserResponse,
  LoginCredentials,
  RegisterData,
  RegisterResponse,
} from "./auth.types";

// Register a new user
export async function registerUser(
  data: RegisterData
): Promise<RegisterResponse> {
  const response = await axiosInstance.post<RegisterResponse>(
    API_ENDPOINTS.AUTH.REGISTER,
    data
  );

  return response.data;
}
// Login existing user
export async function loginUser(
  data: LoginCredentials
): Promise<AuthResponse> {
  const response = await axiosInstance.post<AuthResponse>(
    API_ENDPOINTS.AUTH.LOGIN,
    data
  );

  return response.data;
}

// Get currently logged-in user
export async function getCurrentUser(): Promise<AuthUser> {
  const response = await axiosInstance.get<CurrentUserResponse>(
    API_ENDPOINTS.AUTH.ME
  );

  return response.data.data;
}

// Logout current user
export async function logoutUser(): Promise<void> {
  await axiosInstance.post(
    API_ENDPOINTS.AUTH.LOGOUT
  );
}

export async function forgotPassword(
  email: string
): Promise<{ message: string }> {
  const response = await axiosInstance.post(
    "/auth/forgot-password",
    { email }
  );

  return response.data;
}

export async function resetPassword(
  token: string,
  password: string
): Promise<{ success: boolean; message: string }> {
  const response = await axiosInstance.post(
    `/auth/reset-password/${encodeURIComponent(token)}`,
    {
      newPassword: password,
    }
  );

  return response.data;
}