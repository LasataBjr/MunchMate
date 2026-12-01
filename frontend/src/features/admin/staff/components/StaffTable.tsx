
import { Edit2, Eye, UserCheck, UserX } from "lucide-react";

import Button from "../../../../components/ui/Button";
import StatusBadge from "../../../../components/ui/StatusBadge";

import type { StaffMember } from "../types/staff.types";

interface StaffTableProps {
  staff: StaffMember[];
  onView: (member: StaffMember) => void;
  onEdit: (member: StaffMember) => void;
  onToggleStatus: (member: StaffMember) => void;
}

function formatDate(value: string) {
  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function StaffTable({
  staff,
  onView,
  onEdit,
  onToggleStatus,
}: StaffTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-surface-muted text-xs uppercase tracking-wide text-fg-muted">
            <tr>
              <th scope="col" className="px-5 py-4 font-semibold">Staff member</th>
              <th scope="col" className="px-5 py-4 font-semibold">Role</th>
              <th scope="col" className="px-5 py-4 font-semibold">Status</th>
              <th scope="col" className="px-5 py-4 font-semibold">Created</th>
              <th scope="col" className="px-5 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {staff.map((member) => (
              <tr key={member.id} className="transition-colors hover:bg-surface-muted/60">
                <td className="px-5 py-4">
                  <p className="font-semibold text-fg">{member.name}</p>
                  <p className="mt-1 text-xs text-fg-muted">{member.email}</p>
                </td>

                <td className="px-5 py-4">
                  <span className="font-medium text-fg">{member.role}</span>
                </td>

                <td className="px-5 py-4">
                  <StatusBadge
                  >
                    {member.is_active === 1 ? "Active" : "Inactive"}
                  </StatusBadge>
                </td>

                <td className="px-5 py-4 text-fg-muted">
                  {formatDate(member.created_at)}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(member)}
                      aria-label={`View ${member.name}`}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(member)}
                      aria-label={`Edit ${member.name}`}
                    >
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onToggleStatus(member)}
                      aria-label={
                        member.is_active === 1
                          ? `Deactivate ${member.name}`
                          : `Activate ${member.name}`
                      }
                    >
                      {member.is_active === 1 ? (
                        <UserX className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <UserCheck className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StaffTable;
