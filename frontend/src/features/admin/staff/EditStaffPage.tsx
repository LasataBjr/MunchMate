
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import ErrorMessage from "../../../components/ui/ErrorMessage";
import Skeleton from "../../../components/ui/Skeleton";

import { useDelayedVisible } from "../../../hooks/useDelayedVisible";
import {
  getAdminStaffById,
  getStaffRoles,
  updateStaff,
} from "../../../services/api/staff.api";
import { getApiErrorMessage } from "../../../utils/getApiErrorMessage";
import { usePageTitle } from '../../../utils/usePageTitle';

import StaffForm from "./components/StaffForm";

import type {
  StaffMember,
  StaffRole,
  CreateStaffPayload,
  UpdateStaffPayload,
} from "./types/staff.types";

function EditStaffPage() {
  usePageTitle("Edit staff account");
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const staffId = Number(id);

  const [staff, setStaff] = useState<StaffMember | null>(null);
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const showSkeleton = useDelayedVisible(isLoading);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      if (!Number.isSafeInteger(staffId) || staffId <= 0) {
        setError("Invalid staff ID.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const [staffResponse, rolesResponse] = await Promise.all([
          getAdminStaffById(staffId),
          getStaffRoles(),
        ]);

        if (!cancelled) {
          setStaff(staffResponse.staff);
          setRoles(rolesResponse.roles);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            getApiErrorMessage(error, "Failed to load staff details.")
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [staffId]);

  async function handleSubmit(data: CreateStaffPayload | UpdateStaffPayload) {
    setIsSubmitting(true);

    try {
      await updateStaff(staffId, data);

      navigate("/admin/staff", {
        state: {
          successMessage: "Staff account updated successfully.",
        },
      });
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Failed to update staff account.")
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
          Edit staff member
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Update staff account details, role or password.
        </p>
      </div>

      <div className="mt-8">
        {isLoading && (
          <div role="status" aria-label="Loading staff details" className="min-h-96">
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
            title="Unable to load staff member"
            message={error}
            onRetry={() => window.location.reload()}
          />
        )}

        {!isLoading && !error && staff && (
          <StaffForm
            key={staff.id}
            staff={staff}
            roles={roles}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/admin/staff")}
            isSubmitting={isSubmitting}
            submitLabel="Save changes"
          />
        )}
      </div>
    </div>
  );
}

export default EditStaffPage;
