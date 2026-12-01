
export interface StaffMember {
  id: number;
  name: string;
  email: string;
  role_id: number;
  role: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface StaffRole {
  id: number;
  name: string;
  description: string | null;
}

export interface StaffListResponse {
  success: boolean;
  count: number;
  staff: StaffMember[];
}

export interface StaffDetailsResponse {
  success: boolean;
  staff: StaffMember;
}

export interface StaffRolesResponse {
  success: boolean;
  roles: StaffRole[];
}

export interface StaffMutationResponse {
  success: boolean;
  message: string;
  staff: StaffMember;
}

export interface CreateStaffPayload {
  name: string;
  email: string;
  password: string;
  role_id: number;
}

export interface UpdateStaffPayload {
  name?: string;
  email?: string;
  password?: string;
  role_id?: number;
}
