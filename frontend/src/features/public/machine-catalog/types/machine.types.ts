// These types match the interfaces and response objects in backend

export interface Machine {
  id: number;
  category_id: number;
  category_name: string;
  name: string;
  model_number: string;
  slug: string;
  description: string | null;
  specifications: string | null;
  price_npr: number;
  currency: string;
  primary_image: string | null;
  images?: MachineImage[];
}

export interface MachineCategory {
  id: number;
  name: string;
  description: string | null;
  is_active: number;
  created_at: string;
}

export interface CategoriesResponse {
  success: boolean;
  count: number;
  categories: MachineCategory[];
}

export interface MachinesResponse {
  success: boolean;
  count: number;
  machines: Machine[];
}

export interface MachineImage {
  id: number
  machine_model_id: number
  image_path: string
  is_primary: number | boolean
  display_order: number
}

// Admin machine model includes additional management fields
export interface AdminMachine extends Machine {
  is_active: number;
  created_at: string;
  updated_at: string;
}

// Response returned by GET /machines/admin.
export interface AdminMachinesResponse {
  success: boolean;
  count: number;
  machines: AdminMachine[];
}