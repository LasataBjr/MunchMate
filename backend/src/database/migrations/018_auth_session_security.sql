CREATE TABLE revoked_sessions (
  token_hash TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);

CREATE INDEX idx_revoked_sessions_expiry ON revoked_sessions(expires_at);

CREATE TABLE admin_mfa (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  encrypted_secret TEXT NOT NULL,
  last_used_step INTEGER NOT NULL DEFAULT -1
);
