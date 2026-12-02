
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";

import EmptyState from "../../../components/ui/EmptyState";
import ErrorMessage from "../../../components/ui/ErrorMessage";
import Skeleton from "../../../components/ui/Skeleton";

import { useDelayedVisible } from "../../../hooks/useDelayedVisible";
import { createStaff, getStaffRoles } from "../../../services/api/staff.api";
import { getApiErrorMessage } from "../../../utils/getApiErrorMessage";
import { usePageTitle } from '../../../utils/usePageTitle';

import StaffForm from "./components/StaffForm";

import type {
  CreateStaffPayload,
  StaffRole,
  UpdateStaffPayload,
} from "./types/staff.types";

function CreateStaffPage() {
  usePageTitle("Create staff account");
  const navigate = useNavigate();

  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const showSkeleton = useDelayedVisible(isLoading);

  useEffect(() => {
    let cancelled = false;

    async function loadRoles() {
      try {
        setIsLoading(true);
        setError("");

        const response = await getStaffRoles();

        if (!cancelled) {
          setRoles(response.roles);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            getApiErrorMessage(error, "Failed to load staff roles.")
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadRoles();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleSubmit(
    data: CreateStaffPayload | UpdateStaffPayload
  ) {
    if (!("password" in data) || !data.password) {
      throw new Error("A password is required to create a staff account.");
    }

    setIsSubmitting(true);

    try {
      await createStaff(data as CreateStaffPayload);

      navigate("/admin/staff", {
        state: {
          successMessage: "Staff account created successfully.",
        },
      });
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to create staff account.")
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <Link
        to="/admin/staff"
        className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Staff management
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Add staff member
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Create an account for a new team member.
        </p>
      </div>

      <div className="mt-8">
        {isLoading && (
          <div role="status" aria-label="Loading staff roles" className="min-h-96">
            {showSkeleton && (
              <div className="max-w-3xl space-y-5">
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-80 rounded-xl" />
              </div>
            )}
          </div>
        )}

        {!isLoading && error && (
          <ErrorMessage
            title="Unable to load staff roles"
            message={error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        )}

        {!isLoading && !error && roles.length === 0 && (
          <EmptyState
            as="h2"
            icon={<Users className="h-7 w-7" aria-hidden="true" />}
            title="No staff roles available"
            message="Create an assignable staff role before adding a staff account."
          />
        )}

        {!isLoading && !error && roles.length > 0 && (
          <StaffForm
            roles={roles}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/admin/staff")}
            isSubmitting={isSubmitting}
            submitLabel="Create staff account"
          />
        )}
      </div>
    </div>
  );
}

export default CreateStaffPage;
