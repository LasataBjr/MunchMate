import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { ArrowLeft, Boxes } from 'lucide-react'

import { buttonStyles } from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import Skeleton from '../../../components/ui/Skeleton'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { usePageTitle } from '../../../utils/usePageTitle';
import {
  getAdminMachineById,
  getMachineCategories,
  updateMachine,
  uploadMachineImages,
  setPrimaryMachineImage,
  deleteMachineImage,
} from '../../../services/api/machines.api'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'

import MachineModelForm from './components/MachineModelForm'

import type {
  AdminMachine,
  MachineCategory,
} from '../../public/machine-catalog/types/machine.types'
import type { MachinePayload } from '../../../services/api/machines.api'

function EditMachineModelPage() {
  usePageTitle("Edit machine model");
  const navigate = useNavigate()
  const { id } = useParams()

  const machineId = Number(id)
  const validId = Number.isInteger(machineId) && machineId > 0

  const [machine, setMachine] = useState<AdminMachine | null>(null)
  const [categories, setCategories] = useState<MachineCategory[]>([])
  const [isLoading, setIsLoading] = useState(validId)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const showSkeleton = useDelayedVisible(isLoading)

  useEffect(() => {
    if (!validId) return

    let cancelled = false

    async function loadData() {
      try {
        setIsLoading(true)
        setError('')
        setNotFound(false)

        const [machineResponse, categoryResponse] = await Promise.all([
          getAdminMachineById(machineId),
          getMachineCategories(),
        ])

        if (cancelled) return

        setMachine(machineResponse.machine)
        setCategories(categoryResponse.categories)
      } catch (error) {
        if (cancelled) return

        if (isAxiosError(error) && error.response?.status === 404) {
          setNotFound(true)
        } else {
          setError(getApiErrorMessage(error, 'Failed to load machine model details.'))
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadData()
    return () => {
      cancelled = true
    }
  }, [machineId, validId, reloadKey])

  async function handleSetPrimaryImage(imageId: number) {
    try {
      const response = await setPrimaryMachineImage(machineId, imageId)
      return response.images
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, 'Failed to update primary image.'),
      )
    }
  }

  async function handleDeleteImage(imageId: number) {
    try {
      await deleteMachineImage(machineId, imageId)

      const response = await getAdminMachineById(machineId)

      return response.machine.images ?? []
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, 'Failed to delete machine image.'),
      )
    }
  }

  async function handleSubmit(data: MachinePayload, files: File[]) {
    setIsSubmitting(true)

    try {
      // First, save the machine details.
      await updateMachine(machineId, data)

      // Then, upload any newly selected images.
      if (files.length > 0) {
        await uploadMachineImages(machineId, files)
      }

      navigate('/admin/machines', {
        state: {
          successMessage:
            files.length > 0
              ? 'Machine model and images updated successfully.'
              : 'Machine model updated successfully.',
        },
      })
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, 'Failed to update machine model.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const backLink = (
    <Link
      to="/admin/machines"
      className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Machine models
    </Link>
  )

  if (!validId || notFound) {
    return (
      <div>
        {backLink}
        <EmptyState
          as="h2"
          className="mt-6"
          icon={<Boxes className="h-7 w-7" aria-hidden="true" />}
          title="Machine model not found"
          message="This machine model does not exist or has been removed."
          action={
            <Link to="/admin/machines" className={buttonStyles()}>
              Back to machine models
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div>
      {backLink}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Edit machine model</h1>
          <p className="mt-1 text-sm text-fg-muted">
            {machine
              ? `${machine.name} · ${machine.model_number}`
              : 'Update the catalogue details for this machine model.'}
          </p>
        </div>

        {machine && (
          <StatusBadge tone={machine.is_active === 1 ? 'success' : 'neutral'}>
            {machine.is_active === 1 ? 'Active' : 'Inactive'}
          </StatusBadge>
        )}
      </div>

      <div className="mt-8">
        {isLoading && (
          <div role="status" aria-label="Loading machine model" className="min-h-[32rem]">
            {showSkeleton && (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                  <Skeleton className="h-64 rounded-xl" />
                  <Skeleton className="h-72 rounded-xl" />
                </div>
                <Skeleton className="h-80 rounded-xl" />
              </div>
            )}
          </div>
        )}

        {!isLoading && error && (
          <ErrorMessage
            title="Unable to load machine model"
            message={error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        )}

        {!isLoading && !error && machine && (
          <MachineModelForm
            key={machine.id}
            categories={categories}
            initialMachine={machine}
            onSubmit={handleSubmit}
            onSetPrimaryImage={handleSetPrimaryImage}
            onDeleteImage={handleDeleteImage}
            onCancel={() => navigate('/admin/machines')}
            isSubmitting={isSubmitting}
            submitLabel="Save changes"
          />
        )}
      </div>
    </div>
  )
}

export default EditMachineModelPage;