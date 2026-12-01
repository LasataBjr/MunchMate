
import { db } from "../database/connection.js";

export interface StaffMember {
  id: number;
  name: string;
  email: string;
  role_id: number;
  role: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

interface UpdateStaffData {
  name?: string;
  email?: string;
  role_id?: number;
  passwordHash?: string;
}

// Retrieve staff accounts only.
// Customer accounts and Admin accounts are excluded.
export function getAllStaff(): StaffMember[] {
  return db.prepare(`
    SELECT
      u.id,
      u.name,
      u.email,
      u.role_id,
      r.name AS role,
      u.is_active,
      u.created_at,
      u.updated_at
    FROM users AS u
    INNER JOIN roles AS r ON r.id = u.role_id
    WHERE u.customer_id IS NULL
      AND r.name NOT IN ('Admin', 'Customer')
    ORDER BY u.created_at DESC, u.id DESC
  `).all() as StaffMember[];
}

// Retrieve one staff member.
export function getStaffById(id: number): StaffMember | undefined {
  return db.prepare(`
    SELECT
      u.id,
      u.name,
      u.email,
      u.role_id,
      r.name AS role,
      u.is_active,
      u.created_at,
      u.updated_at
    FROM users AS u
    INNER JOIN roles AS r ON r.id = u.role_id
    WHERE u.id = ?
      AND u.customer_id IS NULL
      AND r.name NOT IN ('Admin', 'Customer')
  `).get(id) as StaffMember | undefined;
}

// Retrieve roles that can be assigned to staff.
export function getStaffRoles() {
  return db.prepare(`
    SELECT id, name, description
    FROM roles
    WHERE name NOT IN ('Admin', 'Customer')
    ORDER BY name ASC
  `).all() as {
    id: number;
    name: string;
    description: string | null;
  }[];
}

// Create a staff account.
export function createStaff(
  name: string,
  email: string,
  passwordHash: string,
  roleId: number
): number {
  const result = db.prepare(`
    INSERT INTO users (
      role_id,
      name,
      email,
      password_hash,
      customer_id,
      is_active
    )
    SELECT
      id,
      ?,
      ?,
      ?,
      NULL,
      1
    FROM roles
    WHERE id = ?
      AND name NOT IN ('Admin', 'Customer')
  `).run(name, email, passwordHash, roleId);

  if (result.changes !== 1) {
    throw new Error("STAFF_ROLE_INVALID");
  }

  return Number(result.lastInsertRowid);
}

// Update staff details, role, or password.
// Every successful update invalidates existing login sessions.
export function updateStaff(
  id: number,
  data: UpdateStaffData
): void {
  const update = db.transaction(() => {
    const staff = getStaffById(id);

    if (!staff) {
      throw new Error("STAFF_NOT_FOUND");
    }

    if (data.role_id !== undefined) {
      const validRole = db.prepare(`
        SELECT id
        FROM roles
        WHERE id = ?
          AND name NOT IN ('Admin', 'Customer')
      `).get(data.role_id);

      if (!validRole) {
        throw new Error("STAFF_ROLE_INVALID");
      }
    }

    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (data.name !== undefined) {
      fields.push("name = ?");
      values.push(data.name);
    }

    if (data.email !== undefined) {
      fields.push("email = ?");
      values.push(data.email);
    }

    if (data.role_id !== undefined) {
      fields.push("role_id = ?");
      values.push(data.role_id);
    }

    if (data.passwordHash !== undefined) {
      fields.push("password_hash = ?");
      values.push(data.passwordHash);
    }

    fields.push("token_version = token_version + 1");
    fields.push("updated_at = CURRENT_TIMESTAMP");

    db.prepare(`
      UPDATE users
      SET ${fields.join(", ")}
      WHERE id = ?
        AND customer_id IS NULL
        AND role_id IN (
          SELECT id FROM roles
          WHERE name NOT IN ('Admin', 'Customer')
        )
    `).run(...values, id);
  });

  update();
}

// Activate or deactivate a staff account.
// Changing status invalidates all existing login sessions.
export function updateStaffStatus(
  id: number,
  isActive: boolean
): void {
  const result = db.prepare(`
    UPDATE users
    SET
      is_active = ?,
      token_version = token_version + 1,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
      AND customer_id IS NULL
      AND role_id IN (
        SELECT id FROM roles
        WHERE name NOT IN ('Admin', 'Customer')
      )
  `).run(isActive ? 1 : 0, id);

  if (result.changes !== 1) {
    throw new Error("STAFF_NOT_FOUND");
  }
}
