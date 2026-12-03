import type { InstallationStatus } from './types/installation.types'

export type InstallationStatusFilter = 'all' | InstallationStatus

export const installationFilterLabels: Record<InstallationStatusFilter, string> = {
  all: 'All',
  pending: 'Pending',
  scheduled: 'Scheduled',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const installationFilters = Object.keys(
  installationFilterLabels
) as InstallationStatusFilter[]

export const installationSteps = ['Pending', 'Scheduled', 'In progress', 'Completed']

// null means the installation left the normal path (cancelled or unknown).
// installationSteps.length means every step is done.
export function getInstallationProgress(status: string): number | null {
  const index: Record<string, number> = {
    pending: 0,
    scheduled: 1,
    in_progress: 2,
    completed: 4,
  }

  return index[status] ?? null
}