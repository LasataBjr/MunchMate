-- Add the Manager role if it does not already exist.
-- Existing Admin and Customer roles remain unchanged.

INSERT INTO roles (name, description)
SELECT 'Manager', 'General operational management access'
WHERE NOT EXISTS (
    SELECT 1
    FROM roles
    WHERE name = 'Manager'
);