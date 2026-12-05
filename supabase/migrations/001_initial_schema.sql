-- WUJIE v2.0 Supabase / PostgreSQL Schema (Phase 3 Ready)
-- Run in Supabase SQL Editor when scaling beyond Zero-Ops Static Hybrid mode.

create table if not exists public.works (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  summary text not null,
  type text not null check (type in ('web', 'miniprogram', 'app', 'extension')),
  scene text not null check (scene in ('效率工具', '创意小游戏', '高颜值 UI', 'AI 套壳实用派')),
  tools text[] not null default '{}',
  model text not null,
  duration text not null,
  turns integer not null default 1 check (turns > 0),
  author text not null,
  author_handle text,
  likes integer not null default 0,
  bookmarks integer not null default 0,
  cover_url text,
  badge_text text not null default '可在线玩',
  links jsonb not null default '{}'::jsonb,
  highlights text[] not null default '{}',
  status text not null default 'published' check (status in ('draft', 'pending', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.work_prompt_steps (
  id bigint generated always as identity primary key,
  work_id bigint not null references public.works(id) on delete cascade,
  step_number integer not null,
  stage text not null,
  title text not null,
  prompt text not null,
  tip text,
  unique (work_id, step_number)
);

create table if not exists public.work_rule_files (
  id bigint generated always as identity primary key,
  work_id bigint not null references public.works(id) on delete cascade,
  filename text not null,
  label text not null,
  content text not null
);

create table if not exists public.work_health_checks (
  work_id bigint primary key references public.works(id) on delete cascade,
  status text not null check (status in ('healthy', 'degraded', 'expired', 'unknown')),
  http_status integer,
  note text,
  testflight_warning boolean not null default false,
  checked_at timestamptz not null default now()
);

create index if not exists idx_works_type_scene on public.works(type, scene);
create index if not exists idx_works_author_handle on public.works(author_handle);
create index if not exists idx_works_created_at on public.works(created_at desc);

alter table public.works enable row level security;
alter table public.work_prompt_steps enable row level security;
alter table public.work_rule_files enable row level security;
alter table public.work_health_checks enable row level security;

create policy "Public read published works" on public.works for select using (status = 'published');
create policy "Public read steps" on public.work_prompt_steps for select using (true);
create policy "Public read rule files" on public.work_rule_files for select using (true);
create policy "Public read health checks" on public.work_health_checks for select using (true);