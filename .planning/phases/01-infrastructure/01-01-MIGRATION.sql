-- Migration: create_run_club_signups
-- Phase: 01-infrastructure / Plan: 01
-- Apply via: Supabase Dashboard > SQL Editor, or Supabase MCP tools

-- Step 1: Create table (INFRA-01)
CREATE TABLE IF NOT EXISTS public.run_club_signups (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name            text NOT NULL,
  email           text NOT NULL UNIQUE,
  contact_consent boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- Step 2: Enable Row Level Security (INFRA-02)
ALTER TABLE public.run_club_signups ENABLE ROW LEVEL SECURITY;

-- Step 3: INSERT-only policy for anonymous users (INFRA-02)
CREATE POLICY "allow_anon_insert"
ON public.run_club_signups
FOR INSERT
TO anon
WITH CHECK (true);
