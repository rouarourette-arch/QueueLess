-- QueueLess monetary precision migration.
-- Safe, non-destructive: NUMERIC preserves existing values while allowing millimes.
ALTER TABLE IF EXISTS services
  ALTER COLUMN price TYPE NUMERIC(10, 3)
  USING price::NUMERIC(10, 3);

ALTER TABLE IF EXISTS payments
  ALTER COLUMN amount TYPE NUMERIC(10, 3)
  USING amount::NUMERIC(10, 3);
