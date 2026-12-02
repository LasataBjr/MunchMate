import type { AdminPayment, AdminPaymentStatus } from './types/payment.types'

export type PaymentStatusFilter = 'all' | AdminPaymentStatus

export const paymentStatusLabels: Record<PaymentStatusFilter, string> = {
  all: 'All',
  pending: 'Pending',
  successful: 'Successful',
  failed: 'Failed',
  expired: 'Expired',
}

export const paymentStatusFilters = Object.keys(paymentStatusLabels) as PaymentStatusFilter[]

export type ProviderFilter = 'all' | 'fonepay' | 'development_simulator'

export const providerFilterLabels: Record<ProviderFilter, string> = {
  all: 'All providers',
  fonepay: 'Fonepay',
  development_simulator: 'Development simulator',
}

export const providerFilters = Object.keys(providerFilterLabels) as ProviderFilter[]

export function providerLabel(provider: string): string {
  if (provider === 'fonepay') return 'Fonepay'
  if (provider === 'development_simulator') return 'Development simulator'

  return provider.replaceAll('_', ' ')
}

// A pending Fonepay payment whose QR request never got a clear answer.
// The QR may or may not exist at Fonepay, so these need checking by a person.
export function hasUncertainQr(payment: AdminPayment): boolean {
  return (
    payment.provider === 'fonepay' &&
    payment.status === 'pending' &&
    (payment.qr_status === 'unknown' || payment.qr_status === 'requesting')
  )
}