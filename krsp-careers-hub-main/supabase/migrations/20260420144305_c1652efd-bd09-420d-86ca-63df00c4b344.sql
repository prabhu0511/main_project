-- Add a category enum and column to jobs
DO $$ BEGIN
  CREATE TYPE public.job_category AS ENUM ('biomedical','mechanical','agriculture','civil','it','other');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS category public.job_category NOT NULL DEFAULT 'other';

CREATE INDEX IF NOT EXISTS jobs_category_idx ON public.jobs(category);