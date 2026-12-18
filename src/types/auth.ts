export type UserRole = "USER" | "PENGELOLA" | "ADMIN";

export interface UserOut {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  name: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export type BusinessStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface BusinessSubmissionPayload {
  name: string;
  category_id: number;
  description?: string;
  address?: string;
  contact?: string;
}

export interface BusinessSubmissionOut {
  id: string;
  name: string;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  description: string | null;
  address: string | null;
  contact: string | null;
  status: BusinessStatus;
  reject_reason: string | null;
  reviewed_at: string | null;
  destination_id: string | null;
  created_at: string;
}
