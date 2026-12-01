
interface StaffFiltersProps {
  search: string;
  roleId: string;
  status: string;
  roles: { id: number; name: string }[];
  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClear: () => void;
}

const controlClass =
  "min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

function StaffFilters({
  search,
  roleId,
  status,
  roles,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onClear,
}: StaffFiltersProps) {
  const hasFilters = Boolean(search || roleId || status);

  return (
    <section
      aria-label="Staff filters"
      className="grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="lg:col-span-2">
        <label
          htmlFor="staff-search"
          className="mb-1.5 block text-sm font-medium text-fg"
        >
          Search staff
        </label>
        <input
          id="staff-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name or email"
          className={controlClass}
        />
      </div>

      <div>
        <label
          htmlFor="staff-role"
          className="mb-1.5 block text-sm font-medium text-fg"
        >
          Role
        </label>
        <select
          id="staff-role"
          value={roleId}
          onChange={(event) => onRoleChange(event.target.value)}
          className={controlClass}
        >
          <option value="">All roles</option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="staff-status"
          className="mb-1.5 block text-sm font-medium text-fg"
        >
          Account status
        </label>
        <select
          id="staff-status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className={controlClass}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {hasFilters && (
        <div className="sm:col-span-2 lg:col-span-4">
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-semibold text-accent hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}

export default StaffFilters;
