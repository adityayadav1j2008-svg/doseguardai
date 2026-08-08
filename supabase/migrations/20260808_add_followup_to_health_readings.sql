-- Add follow-up status and clinician note to health_readings
ALTER TABLE public.health_readings
  ADD COLUMN follow_up_status TEXT NOT NULL DEFAULT 'none',
  ADD COLUMN clinician_note TEXT;

-- Index to query by status (optional, helps UI queries)
CREATE INDEX IF NOT EXISTS idx_health_readings_follow_up_status ON public.health_readings (follow_up_status);
