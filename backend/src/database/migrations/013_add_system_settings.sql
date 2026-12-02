
-- Store business information and system preferences.
-- Settings are global and editable by Admin users only.

CREATE TABLE IF NOT EXISTS system_settings (
    setting_key TEXT PRIMARY KEY,
    setting_value TEXT NOT NULL,
    updated_by INTEGER,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (updated_by)
        REFERENCES users(id)
        ON DELETE SET NULL
);

-- Initial defaults. Empty business contact details can be filled in later.
INSERT OR IGNORE INTO system_settings (setting_key, setting_value)
VALUES
    ('business_name', 'GRAB 24 VENDINGS'),
    ('business_email', ''),
    ('business_phone', ''),
    ('business_address', ''),
    ('currency', 'NPR'),
    ('timezone', 'Asia/Kathmandu'),
    ('date_format', 'DD/MM/YYYY');
