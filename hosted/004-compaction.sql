ALTER TABLE atmos_reading_rollups ADD COLUMN IF NOT EXISTS compacted boolean NOT NULL DEFAULT false;
