-- A user can now keep several portfolios, publish one at its own link, and we count PDF downloads.
ALTER TABLE user_portfolios DROP CONSTRAINT IF EXISTS user_portfolios_user_id_key;
ALTER TABLE user_portfolios ADD COLUMN title VARCHAR(80) NOT NULL DEFAULT 'My Portfolio';
ALTER TABLE user_portfolios ADD COLUMN slug VARCHAR(80);
ALTER TABLE user_portfolios ADD COLUMN published BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE user_portfolios ADD COLUMN downloads INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX ux_user_portfolios_slug ON user_portfolios (lower(slug)) WHERE slug IS NOT NULL;
CREATE INDEX idx_user_portfolios_user ON user_portfolios (user_id, updated_at DESC);
