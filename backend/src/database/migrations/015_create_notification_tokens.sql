
-- Store browser/device registration tokens for authenticated users.

CREATE TABLE IF NOT EXISTS notification_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER NOT NULL,

    token TEXT NOT NULL UNIQUE,

    platform TEXT NOT NULL DEFAULT 'web'
        CHECK (platform IN ('web')),

    is_active INTEGER NOT NULL DEFAULT 1
        CHECK (is_active IN (0, 1)),

    last_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- Quickly retrieve active tokens belonging to a user.
CREATE INDEX IF NOT EXISTS idx_notification_tokens_user_active
ON notification_tokens(user_id, is_active);
