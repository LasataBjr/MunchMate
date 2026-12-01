
import { useState, type FormEvent } from "react";

import Button from "../../../../components/ui/Button";
import ErrorMessage from "../../../../components/ui/ErrorMessage";

import type {
  StaffMember,
  StaffRole,
  CreateStaffPayload,
  UpdateStaffPayload,
} from "../types/staff.types";

interface StaffFormProps {
  roles: StaffRole[];
  staff?: StaffMember;
  onSubmit: (
    data: CreateStaffPayload | UpdateStaffPayload
  ) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  error?: string;
  submitLabel: string;
}

const controlClass =
  "min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

function StaffForm({
  roles,
  staff,
  onSubmit,
  onCancel,
  isSubmitting,
  error,
  submitLabel,
}: StaffFormProps) {
  const isEditing = Boolean(staff);

  const [name, setName] = useState(staff?.name ?? "");
  const [email, setEmail] = useState(staff?.email ?? "");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState(
    staff ? String(staff.role_id) : ""
  );

  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!roleId) {
      setFormError("Please select a staff role.");
      return;
    }

    if (!isEditing && password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    if (password && password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      role_id: Number(roleId),
      ...(password ? { password } : {}),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save staff account."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 rounded-xl border border-line bg-surface p-5 sm:p-7"
    >
      {error && (
        <ErrorMessage
          title="Unable to save staff account"
          message={error}
        />
      )}

      {formError && (
        <ErrorMessage
          title="Please check the form"
          message={formError}
        />
      )}

      <div>
        <h2 className="text-lg font-bold text-fg">Account information</h2>
        <p className="mt-1 text-sm text-fg-muted">
          {isEditing
            ? "Update the staff member's account details."
            : "Enter the details for the new staff account."}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="staff-name" className="mb-1.5 block text-sm font-medium text-fg">
            Full name
          </label>
          <input
            id="staff-name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={150}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={controlClass}
            placeholder="Enter full name"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="staff-email" className="mb-1.5 block text-sm font-medium text-fg">
            Email address
          </label>
          <input
            id="staff-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={controlClass}
            placeholder="name@example.com"
          />
        </div>

        <div>
          <label htmlFor="staff-role" className="mb-1.5 block text-sm font-medium text-fg">
            Staff role
          </label>
          <select
            id="staff-role"
            required
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            className={controlClass}
          >
            <option value="" disabled>Select a role</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>

          {roles.find((role) => String(role.id) === roleId)?.description && (
            <p className="mt-1.5 text-xs text-fg-muted">
              {roles.find((role) => String(role.id) === roleId)?.description}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="staff-password" className="mb-1.5 block text-sm font-medium text-fg">
            {isEditing ? "New password (optional)" : "Password"}
          </label>
          <input
            id="staff-password"
            type="password"
            autoComplete={isEditing ? "new-password" : "new-password"}
            required={!isEditing}
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={controlClass}
            placeholder={isEditing ? "Leave blank to keep current" : "At least 8 characters"}
          />
          {isEditing && (
            <p className="mt-1.5 text-xs text-fg-muted">
              Leave blank if you do not want to change the password.
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default StaffForm;
