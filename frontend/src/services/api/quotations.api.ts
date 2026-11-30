import { api } from '../../lib/api'

import type {
  MyQuotationsResponse,
  MyQuotationDetailsResponse,
  QuotationDecision,
  QuotationDecisionResponse,
} from '../../features/customer/quotations/types/quotation.types'

import type {
  AdminQuotationsResponse,
  AdminQuotationDetailsResponse,
  QuotationMutationResponse,
  CreateQuotationInput,
  UpdateQuotationInput,
} from "../../features/admin/quotations/types/quotation.types";

export async function getMyQuotations() {
  const response = await api.get<MyQuotationsResponse>(
    '/quotations/my'
  )

  return response.data
}

export async function getMyQuotationById(id: number) {
  const response = await api.get<MyQuotationDetailsResponse>(
    `/quotations/my/${id}`
  )

  return response.data
}

export async function decideMyQuotation(
  id: number,
  status: QuotationDecision
) {
  const response = await api.patch<QuotationDecisionResponse>(
    `/quotations/${id}/decision`,
    { status }
  )

  return response.data
}

// Get quotations for Admin
export async function getAdminQuotations() {
  const response = await api.get<AdminQuotationsResponse>(
    "/quotations"
  );

  return response.data;
}

// Get one quotation with customer and item details
export async function getAdminQuotationById(id: number) {
  const response = await api.get<AdminQuotationDetailsResponse>(
    `/quotations/${id}`
  );

  return response.data;
}

// Create a draft quotation
export async function createAdminQuotation(
  input: CreateQuotationInput
) {
  const response = await api.post<QuotationMutationResponse>(
    "/quotations",
    input
  );

  return response.data;
}

// Update an existing draft quotation
export async function updateAdminQuotation(
  id: number,
  input: UpdateQuotationInput
) {
  const response = await api.put<QuotationMutationResponse>(
    `/quotations/${id}`,
    input
  );

  return response.data;
}

// Send a draft quotation to the customer.
export async function sendAdminQuotation(id: number) {
  const response = await api.patch<QuotationMutationResponse>(
    `/quotations/${id}/status`,
    { status: "sent" }
  );

  return response.data;
}