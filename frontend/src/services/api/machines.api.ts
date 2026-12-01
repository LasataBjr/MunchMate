import { api } from "../../lib/api";

import type {
  CategoriesResponse,
  MachinesResponse,
  Machine,
  AdminMachine,
  AdminMachinesResponse,
  MachineCategory,
  MachineImage,
} from "../../features/public/machine-catalog/types/machine.types";

export interface MachineDetailsResponse {
  success: boolean;
  machine: Machine;
}

export interface AdminMachineDetailsResponse {
  success: boolean;
  machine: AdminMachine;
}

export interface MachineMutationResponse {
  success: boolean;
  message: string;
  machine: Partial<AdminMachine> & {
    id: number;
  };
}

export interface MachinePayload {
  category_id: number;
  name: string;
  model_number: string;
  slug: string;
  description: string | null;
  specifications: string | null;
  base_price_paisa: number;
}


export async function getMachines() {
  const response = await api.get<MachinesResponse>("/machines");
  return response.data;
}

export async function getMachineCategories() {
  const response = await api.get<CategoriesResponse>("/machines/categories");
  return response.data;
}

export async function getMachineById(id: number) {
  const response = await api.get<MachineDetailsResponse>(`/machines/${id}`);
  return response.data;
}

export async function getAdminMachines() {
  const response = await api.get<AdminMachinesResponse>("/machines/admin");
  return response.data;
}

export async function getAdminMachineById(id: number) {
  const response = await api.get<AdminMachineDetailsResponse>(
    `/machines/admin/${id}`,
  );
  return response.data;
}

export async function createMachine(input: MachinePayload) {
  const response = await api.post<MachineMutationResponse>(
    "/machines",
    input,
  );
  return response.data;
}

export async function updateMachine(id: number, input: MachinePayload) {
  const response = await api.put<MachineMutationResponse>(
    `/machines/${id}`,
    input,
  );
  return response.data;
}

export async function updateMachineStatus(id: number, is_active: boolean) {
  const response = await api.patch<MachineMutationResponse>(
    `/machines/${id}/status`,
    { is_active },
  );
  return response.data;
}

export interface MachineImagesResponse {
  success: boolean;
  message: string;
  images: MachineImage[];
}

export async function uploadMachineImages(
  machineId: number,
  files: File[],
) {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file);
  });

  const response = await api.post<MachineImagesResponse>(
    `/machines/${machineId}/images`,
    formData,
  );

  return response.data;
}

export async function setPrimaryMachineImage(
  machineId: number,
  imageId: number,
) {
  const response = await api.patch<MachineImagesResponse>(
    `/machines/${machineId}/images/${imageId}/primary`,
  );

  return response.data;
}

export async function deleteMachineImage(
  machineId: number,
  imageId: number,
) {
  const response = await api.delete<{
    success: boolean;
    message: string;
  }>(`/machines/${machineId}/images/${imageId}`);

  return response.data;
}

export interface AdminCategoriesResponse {
  success: boolean;
  count: number;
  categories: MachineCategory[];
}

export interface CategoryMutationResponse {
  success: boolean;
  message: string;
  category: MachineCategory;
}

export interface MachineCategoryPayload {
  name: string;
  description: string | null;
}

// Get all categories, including inactive ones (Admin only)
export async function getAdminMachineCategories() {
  const response = await api.get<AdminCategoriesResponse>(
    "/machines/admin/categories",
  );
  return response.data;
}

// Create a category
export async function createMachineCategory(
  input: MachineCategoryPayload,
) {
  const response = await api.post<CategoryMutationResponse>(
    "/machines/categories",
    input,
  );
  return response.data;
}

// Update a category
export async function updateMachineCategory(
  id: number,
  input: MachineCategoryPayload,
) {
  const response = await api.put<CategoryMutationResponse>(
    `/machines/categories/${id}`,
    input,
  );
  return response.data;
}

// Activate or deactivate a category
export async function updateMachineCategoryStatus(
  id: number,
  is_active: boolean,
) {
  const response = await api.patch<CategoryMutationResponse>(
    `/machines/categories/${id}/status`,
    { is_active },
  );
  return response.data;
}