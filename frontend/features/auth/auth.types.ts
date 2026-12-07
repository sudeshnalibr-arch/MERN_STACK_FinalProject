
export type UserRole =
  | "candidate"
  | "recruiter"
  | "interviewer"
  | "admin";

export interface AuthUser {
   _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

// export interface AuthResponse {
//   message: string;
//   user: AuthUser;
// }

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    accessToken: string;
  };
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: AuthUser;
}

export interface CurrentUserResponse {
  success: boolean;
  message: string;
  data: AuthUser;
}
