-- Run once in the Supabase SQL editor (adds auth support to your existing users table).
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'customer';

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('customer', 'driver', 'admin'));

-- Email must be unique (skip if you already have this)
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (LOWER(email));

-- To create an admin: register normally, then run:
-- UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
