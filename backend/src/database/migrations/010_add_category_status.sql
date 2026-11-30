ALTER TABLE machine_categories
ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1
CHECK (is_active IN (0, 1));