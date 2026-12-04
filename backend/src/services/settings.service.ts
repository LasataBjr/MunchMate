import { db } from "../database/connection.js";
import { updateSettingsSchema, type UpdateSettingsInput } from "../validators/settings.validator.js";

export function getSystemSettings(): UpdateSettingsInput {
  const rows = db.prepare("SELECT setting_key, setting_value FROM system_settings").all() as
    { setting_key: string; setting_value: string }[];
  return updateSettingsSchema.parse(Object.fromEntries(rows.map(row => [row.setting_key, row.setting_value])));
}

export function updateSystemSettings(settings: UpdateSettingsInput, adminUserId: number) {
  const save = db.prepare(`
    INSERT INTO system_settings (setting_key, setting_value, updated_by) VALUES (?, ?, ?)
    ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value,
      updated_by = excluded.updated_by, updated_at = CURRENT_TIMESTAMP
  `);
  return db.transaction(() => {
    for (const [key, value] of Object.entries(settings)) save.run(key, value, adminUserId);
    return getSystemSettings();
  })();
}
