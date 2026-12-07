
export type UserRole =
  | "candidate"
  | "recruiter"
  | "interviewer"
  | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  bio?: string;
  location?: string;
  skills?: string[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfileData {
  name: string;
  phone?: string;
  bio?: string;
  location?: string;
  skills?: string[];
}

export interface UserFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | "all";
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  totalPages: number;
}

export interface UserResponse {
  user: User;
}

export interface MessageResponse {
  message: string;
}
