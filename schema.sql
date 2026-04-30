-- Copy and run this in your Supabase SQL Editor

-- 1. Create Questions Table
create table public.questions (
  id uuid default gen_random_uuid() primary key,
  content text not null,
  options jsonb not null, -- Array of strings e.g. ["Option A", "Option B", "Option C", "Option D"]
  correct_index integer not null, -- 0, 1, 2, or 3
  difficulty_tag text not null default 'medium',
  topic_tag text not null,
  trap_tag boolean default false,
  should_get boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Quiz Attempts Table
create table public.quiz_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  total_score integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create Attempt Answers Table
create table public.attempt_answers (
  id uuid default gen_random_uuid() primary key,
  attempt_id uuid references public.quiz_attempts on delete cascade not null,
  question_id uuid references public.questions on delete cascade not null,
  selected_index integer not null,
  is_correct boolean not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Create Analysis Reports Table
create table public.analysis_reports (
  id uuid default gen_random_uuid() primary key,
  attempt_id uuid references public.quiz_attempts on delete cascade not null,
  gemini_feedback_json jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security) - Basic Setup for Student Project
alter table public.questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.analysis_reports enable row level security;

-- Create Policies to let users read questions and manage their own data
create policy "Anyone can view questions" on public.questions for select using (true);

create policy "Users can insert their own attempts" on public.quiz_attempts for insert with check (auth.uid() = user_id);
create policy "Users can view their own attempts" on public.quiz_attempts for select using (auth.uid() = user_id);

create policy "Users can insert answers for their attempts" on public.attempt_answers for insert with check (
  exists (select 1 from public.quiz_attempts where id = attempt_id and user_id = auth.uid())
);
create policy "Users can view answers for their attempts" on public.attempt_answers for select using (
  exists (select 1 from public.quiz_attempts where id = attempt_id and user_id = auth.uid())
);

create policy "Users can insert analysis for their attempts" on public.analysis_reports for insert with check (
  exists (select 1 from public.quiz_attempts where id = attempt_id and user_id = auth.uid())
);
create policy "Users can view analysis for their attempts" on public.analysis_reports for select using (
  exists (select 1 from public.quiz_attempts where id = attempt_id and user_id = auth.uid())
);
