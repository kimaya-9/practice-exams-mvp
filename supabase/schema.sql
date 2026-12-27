-- PrepPilot database schema
-- Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to run again: it only creates what is missing and replaces policies/functions.

-- ─────────────────────────────────────────────────────────────
-- 1. Tables
-- ─────────────────────────────────────────────────────────────

-- One row per practice exam. A parent (owner) can have many exams.
create table if not exists public.exams (
  id            uuid primary key default gen_random_uuid(),
  -- The parent who owns the exam. Deleting the user deletes their exams.
  owner_id      uuid not null default auth.uid()
                  references auth.users (id) on delete cascade,
  -- All versions of the "same" exam share a series_id.
  series_id     uuid not null default gen_random_uuid(),
  version       integer not null default 1 check (version >= 1),
  school_class  text not null,
  subject       text not null,
  topics        text[] not null,
  difficulty    text not null check (difficulty in ('easy', 'medium', 'hard')),
  -- Last safety net: the form and the server check this too.
  num_questions integer not null check (num_questions between 5 and 20),
  language      text not null,
  status        text not null default 'draft' check (status in ('draft', 'approved')),
  created_at    timestamptz not null default now()
);

-- One row per question. Deleting an exam deletes its questions.
create table if not exists public.questions (
  id        uuid primary key default gen_random_uuid(),
  exam_id   uuid not null references public.exams (id) on delete cascade,
  number    integer not null check (number between 1 and 20),
  question  text not null,
  answer    text not null,
  -- Each question number appears only once per exam.
  unique (exam_id, number)
);

-- The text before the first change; empty while nothing was changed (section 5).
alter table public.questions add column if not exists original_question text;
alter table public.questions add column if not exists original_answer text;

-- Makes "my exams" lookups fast.
create index if not exists exams_owner_id_idx on public.exams (owner_id);

-- A version number exists only once per exam, also after a double click.
create unique index if not exists exams_version_once_idx on public.exams (owner_id, series_id, version);

-- ─────────────────────────────────────────────────────────────
-- 2. Who may use the tables
-- ─────────────────────────────────────────────────────────────
-- Signed-in users may use the tables (RLS below limits them to their own rows).
-- Signed-out visitors ("anon") get no access at all.
grant select, insert, update, delete on public.exams, public.questions to authenticated;
revoke all on public.exams, public.questions from anon;

-- ─────────────────────────────────────────────────────────────
-- 3. Row Level Security: parents see only their own data
-- ─────────────────────────────────────────────────────────────
alter table public.exams     enable row level security;
alter table public.questions enable row level security;

-- exams: only rows where I am the owner
drop policy if exists "exams_select_own" on public.exams;
create policy "exams_select_own" on public.exams
  for select to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "exams_insert_own" on public.exams;
create policy "exams_insert_own" on public.exams
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "exams_update_own" on public.exams;
create policy "exams_update_own" on public.exams
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "exams_delete_own" on public.exams;
create policy "exams_delete_own" on public.exams
  for delete to authenticated
  using (owner_id = (select auth.uid()));

-- questions: only questions that belong to one of my exams
drop policy if exists "questions_select_own" on public.questions;
create policy "questions_select_own" on public.questions
  for select to authenticated
  using (exists (
    select 1 from public.exams e
    where e.id = exam_id and e.owner_id = (select auth.uid())
  ));

drop policy if exists "questions_insert_own" on public.questions;
create policy "questions_insert_own" on public.questions
  for insert to authenticated
  with check (exists (
    select 1 from public.exams e
    where e.id = exam_id and e.owner_id = (select auth.uid())
  ));

drop policy if exists "questions_update_own" on public.questions;
create policy "questions_update_own" on public.questions
  for update to authenticated
  using (exists (
    select 1 from public.exams e
    where e.id = exam_id and e.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.exams e
    where e.id = exam_id and e.owner_id = (select auth.uid())
  ));

drop policy if exists "questions_delete_own" on public.questions;
create policy "questions_delete_own" on public.questions
  for delete to authenticated
  using (exists (
    select 1 from public.exams e
    where e.id = exam_id and e.owner_id = (select auth.uid())
  ));

-- ─────────────────────────────────────────────────────────────
-- 4. Editing a question sets an approved exam back to draft
-- ─────────────────────────────────────────────────────────────
-- Runs as the user who made the edit (not "security definer"), so RLS still applies.
create or replace function public.set_exam_draft_on_question_edit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.exams
     set status = 'draft'
   where id = new.exam_id
     and status = 'approved';
  return new;
end;
$$;

drop trigger if exists questions_set_exam_draft on public.questions;
create trigger questions_set_exam_draft
  after update on public.questions
  for each row
  when (old.question is distinct from new.question
        or old.answer is distinct from new.answer)
  execute function public.set_exam_draft_on_question_edit();

-- ─────────────────────────────────────────────────────────────
-- 5. The first text of a question is kept, so parents can restore it
-- ─────────────────────────────────────────────────────────────
create or replace function public.keep_original_question()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.original_question := coalesce(old.original_question, old.question);
  new.original_answer := coalesce(old.original_answer, old.answer);
  return new;
end;
$$;

drop trigger if exists questions_keep_original on public.questions;
create trigger questions_keep_original
  before update on public.questions
  for each row
  when (old.question is distinct from new.question
        or old.answer is distinct from new.answer)
  execute function public.keep_original_question();
