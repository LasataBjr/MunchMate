
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Edit2, Mail, ShieldCheck, UserRound } from "lucide-react";

import Button from "../../../components/ui/Button";
import ErrorMessage from "../../../components/ui/ErrorMessage";
import Skeleton from "../../../components/ui/Skeleton";
import StatusBadge from "../../../components/ui/StatusBadge";

import { useDelayedVisible } from "../../../hooks/useDelayedVisible";
import { getAdminStaffById } from "../../../services/api/staff.api";
import { getApiErrorMessage } from "../../../utils/getApiErrorMessage";
import { usePageTitle } from '../../../utils/usePageTitle';

import type { StaffMember } from "./types/staff.types";

function formatDate(value: string) {
  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function StaffDetailsPage() {
  usePageTitle("Staff details");
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const staffId = Number(id);

  const [staff, setStaff] = useState<StaffMember | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const showSkeleton = useDelayedVisible(isLoading);

  useEffect(() => {
    let cancelled = false;

    async function loadStaff() {
      if (!Number.isSafeInteger(staffId) || staffId <= 0) {
        setError("Invalid staff ID.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const response = await getAdminStaffById(staffId);

        if (!cancelled) setStaff(response.staff);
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

    void loadStaff();

    return () => {
      cancelled = true;
    };
  }, [staffId]);

  return (
    <div>
      <Link
        to="/admin/staff"
        className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Staff management
      </Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Staff details
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            View staff account information.
          </p>
        </div>

        {staff && (
          <Button onClick={() => navigate(`/admin/staff/${staff.id}/edit`)}>
            <Edit2 className="h-4 w-4" aria-hidden="true" />
            Edit staff
          </Button>
        )}
      </div>

      <div className="mt-8">
        {isLoading && (
          <div role="status" aria-label="Loading staff details">
            {showSkeleton && (
              <div className="max-w-3xl space-y-4">
                <Skeleton className="h-40 rounded-xl" />
                <Skeleton className="h-56 rounded-xl" />
              </div>
            )}
          </div>
        )}

        {!isLoading && error && (
          <ErrorMessage
            title="Unable to load staff details"
            message={error}
            onRetry={() => window.location.reload()}
          />
        )}

        {!isLoading && !error && staff && (
          <div className="max-w-3xl space-y-5">
            <section className="rounded-xl border border-line bg-surface p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <UserRound className="h-7 w-7" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold text-fg">{staff.name}</h2>
                  <p className="mt-1 break-all text-sm text-fg-muted">
                    {staff.email}
                  </p>
                </div>

                <StatusBadge tone={staff.is_active === 1 ? "success" : "neutral"}>
                  {staff.is_active === 1 ? "Active" : "Inactive"}
                </StatusBadge>
              </div>
            </section>

            <section className="rounded-xl border border-line bg-surface p-5 sm:p-7">
              <h2 className="text-lg font-bold text-fg">Account information</h2>

              <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                    Staff name
                  </dt>
                  <dd className="mt-1 font-medium text-fg">{staff.name}</dd>
                </div>

                <div>
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email address
                  </dt>
                  <dd className="mt-1 break-all font-medium text-fg">
                    {staff.email}
                  </dd>
                </div>

                <div>
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Assigned role
                  </dt>
                  <dd className="mt-1 font-medium text-fg">{staff.role}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    Account status
                  </dt>
                  <dd className="mt-2">
                    <StatusBadge tone={staff.is_active === 1 ? "success" : "neutral"}>
                      {staff.is_active === 1 ? "Active" : "Inactive"}
                    </StatusBadge>
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    Created
                  </dt>
                  <dd className="mt-1 text-sm text-fg">
                    {formatDate(staff.created_at)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    Last updated
                  </dt>
                  <dd className="mt-1 text-sm text-fg">
                    {formatDate(staff.updated_at)}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default StaffDetailsPage;
