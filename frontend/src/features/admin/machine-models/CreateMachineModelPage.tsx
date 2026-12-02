import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Tags } from 'lucide-react'

import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import Skeleton from '../../../components/ui/Skeleton'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { createMachine, getMachineCategories, uploadMachineImages, } from '../../../services/api/machines.api'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'
import { usePageTitle } from '../../../utils/usePageTitle';

import MachineModelForm from './components/MachineModelForm'

import type { MachineCategory } from '../../public/machine-catalog/types/machine.types'
import type { MachinePayload } from '../../../services/api/machines.api'

function CreateMachineModelPage() {
  usePageTitle("Add machine model");
  const navigate = useNavigate()

  const [categories, setCategories] = useState<MachineCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const showSkeleton = useDelayedVisible(isLoading)

  useEffect(() => {
    let cancelled = false

    async function loadCategories() {
      try {
        setIsLoading(true)
        setError('')

        const response = await getMachineCategories()
        if (!cancelled) setCategories(response.categories)
      } catch (error) {
        if (!cancelled) {
          setError(getApiErrorMessage(error, 'Failed to load machine categories.'))
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadCategories()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  async function handleSubmit(data: MachinePayload, files: File[]) {
    setIsSubmitting(true)

    try {
      // Create the machine model.
      const response = await createMachine(data)

      // Upload images using the newly created machine ID.
      if (files.length > 0) {
        await uploadMachineImages(response.machine.id, files)
      }

      // Return to the machine list.
      navigate('/admin/machines', {
        state: {
          successMessage:
            files.length > 0
              ? 'Machine model and images created successfully.'
              : 'Machine model created successfully.',
        },
      })
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, 'Failed to create machine model.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <Link
        to="/admin/machines"
        className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Machine models
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Add machine model</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Add a new machine model to the catalogue.
        </p>
      </div>

      <div className="mt-8">
        {isLoading && (
          <div role="status" aria-label="Loading form" className="min-h-[32rem]">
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
            title="Unable to load the form"
            message={error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        )}

        {!isLoading && !error && categories.length === 0 && (
          <EmptyState
            as="h2"
            icon={<Tags className="h-7 w-7" aria-hidden="true" />}
            title="Create a category first"
            message="Every machine model belongs to a category. Add at least one category, then come back to add the model."
          />
        )}

        {!isLoading && !error && categories.length > 0 && (
          <MachineModelForm
            categories={categories}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/admin/machines')}
            isSubmitting={isSubmitting}
            submitLabel="Create machine model"
          />
        )}
      </div>
    </div>
  )
}

export default CreateMachineModelPage;