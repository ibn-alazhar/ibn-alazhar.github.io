-- ============================================================
-- Ibn Al-Azhar v9.0 — Normalized Database Schema + pgvector RAG + Strict RLS
-- Non-destructive: does NOT drop existing `public.platform_kv` or `pdfs` bucket.
-- Target: Supabase PostgreSQL (https://yvevhugdaarzgfrshhue.supabase.co)
-- ============================================================

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- 1) Roles enum
do $$ begin
  create type public.user_role as enum ('student', 'moderator', 'admin', 'super_admin');
exception when duplicate_object then null; end $$;

-- 2) Profiles (linked 1:1 to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  nickname text,
  role public.user_role not null default 'student',
  faculty text default 'كلية اللغة العربية',
  branch text default 'المنصورة',
  academic_year int not null default 1 check (academic_year between 1 and 6),
  avatar_url text,
  points int not null default 0,
  streak_days int not null default 0,
  save_ai_history boolean not null default true,
  preferred_dialect text not null default 'mixed' check (preferred_dialect in ('msa', 'egyptian', 'mixed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper function to check user role safely in RLS
create or replace function public.has_role(required_roles public.user_role[])
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = any(required_roles)
  );
$$;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) Academic Structure
create table if not exists public.faculties (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  description text,
  icon_key text not null default 'school',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid references public.faculties(id) on delete cascade,
  academic_year int not null check (academic_year between 1 and 6),
  term int not null default 1 check (term in (1, 2)),
  code text,
  name_ar text not null,
  category text, -- النحو، الصرف، البلاغة، الفقه، التفسير، الحديث...
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4) Books & PDF Library + RAG chunks
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid references public.faculties(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  academic_year int not null default 1,
  title text not null,
  author text,
  description text,
  storage_bucket text not null default 'pdfs',
  storage_path text not null,
  public_url text,
  page_count int,
  file_size_bytes bigint,
  is_published boolean not null default true,
  allow_offline boolean not null default true,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.book_chunks (
  id bigserial primary key,
  book_id uuid not null references public.books(id) on delete cascade,
  page_number int not null,
  chunk_index int not null default 0,
  content text not null,
  embedding vector(768),
  created_at timestamptz not null default now()
);

create index if not exists idx_book_chunks_book on public.book_chunks(book_id, page_number);
create index if not exists idx_book_chunks_embedding on public.book_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 50);

-- RAG Vector Search RPC
create or replace function public.match_book_chunks(
  query_embedding vector(768),
  match_count int default 6,
  filter_book_id uuid default null,
  min_similarity float default 0.35
)
returns table (
  id bigint,
  book_id uuid,
  book_title text,
  page_number int,
  content text,
  similarity float
)
language sql stable security definer as $$
  select
    c.id,
    c.book_id,
    b.title as book_title,
    c.page_number,
    c.content,
    1 - (c.embedding <=> query_embedding) as similarity
  from public.book_chunks c
  join public.books b on b.id = c.book_id
  where b.is_published = true
    and (filter_book_id is null or c.book_id = filter_book_id)
    and 1 - (c.embedding <=> query_embedding) >= min_similarity
  order by c.embedding <=> query_embedding
  limit greatest(1, least(match_count, 15));
$$;

-- 5) AI Configuration, Conversations, Messages & Usage Logs
create table if not exists public.ai_providers (
  id text primary key, -- 'gemini', 'openai', 'anthropic'
  display_name text not null,
  default_model text not null,
  allowed_models jsonb not null default '[]'::jsonb,
  is_enabled boolean not null default true,
  is_default boolean not null default false,
  daily_requests_limit_per_user int not null default 40,
  daily_tokens_limit_per_user int not null default 80000,
  max_output_tokens int not null default 2048,
  updated_at timestamptz not null default now()
);

insert into public.ai_providers (id, display_name, default_model, allowed_models, is_enabled, is_default)
values
  ('gemini', 'Google Gemini', 'gemini-2.5-flash', '["gemini-2.5-flash","gemini-2.5-pro"]'::jsonb, true, true),
  ('openai', 'OpenAI', 'gpt-4o-mini', '["gpt-4o-mini","gpt-4o"]'::jsonb, true, false)
on conflict (id) do nothing;

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'محادثة جديدة',
  mode text not null default 'chat',
  subject text,
  book_id uuid references public.books(id) on delete set null,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  mode text,
  tool text,
  provider text,
  model text,
  citations jsonb not null default '[]'::jsonb,
  rating smallint check (rating between 1 and 5),
  feedback_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_usage_logs (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null,
  model text not null,
  mode text,
  tool text,
  prompt_tokens int not null default 0,
  completion_tokens int not null default 0,
  latency_ms int,
  status text not null default 'ok',
  error_code text,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_usage_user_day on public.ai_usage_logs(user_id, created_at desc);

-- 6) Community, Comments, Reports & Study Groups
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category text not null default 'عام',
  title text,
  body text not null,
  attachment_url text,
  status text not null default 'published' check (status in ('published', 'hidden', 'pending_review')),
  is_pinned boolean not null default false,
  likes_count int not null default 0,
  comments_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now()
);

create table if not exists public.community_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'comment', 'user')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed', 'action_taken')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  subject text,
  academic_year int,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7) Quizzes, Progress, Notes, Notifications, Tickets & Audit
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject_id uuid references public.subjects(id) on delete set null,
  academic_year int,
  questions jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid references public.quizzes(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score int not null,
  max_score int not null,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.student_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text,
  title text not null,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid references public.profiles(id) on delete cascade, -- null = broadcast
  title text not null,
  body text not null,
  deep_link text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigserial primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.app_config (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ============================================================
-- STRICT ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.faculties enable row level security;
alter table public.subjects enable row level security;
alter table public.books enable row level security;
alter table public.book_chunks enable row level security;
alter table public.ai_providers enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_reports enable row level security;
alter table public.study_groups enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.student_notes enable row level security;
alter table public.notifications enable row level security;
alter table public.support_tickets enable row level security;
alter table public.audit_logs enable row level security;
alter table public.app_config enable row level security;

-- Profiles
create policy "profiles_select_self_or_staff" on public.profiles
  for select using (id = auth.uid() or public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "profiles_update_self" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "profiles_super_admin_all" on public.profiles
  for all using (public.has_role(array['super_admin']::public.user_role[]));

-- Academic catalog (public read, admin write)
create policy "faculties_read" on public.faculties for select using (is_active = true or public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "faculties_admin" on public.faculties for all using (public.has_role(array['admin','super_admin']::public.user_role[]));

create policy "subjects_read" on public.subjects for select using (is_active = true or public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "subjects_admin" on public.subjects for all using (public.has_role(array['admin','super_admin']::public.user_role[]));

create policy "books_read" on public.books for select using (is_published = true or public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "books_admin" on public.books for all using (public.has_role(array['admin','super_admin']::public.user_role[]));

create policy "book_chunks_admin_only" on public.book_chunks for all using (public.has_role(array['admin','super_admin']::public.user_role[]));

-- AI tables (strict owner-only for conversations/messages/usage)
create policy "ai_providers_read" on public.ai_providers for select using (auth.role() = 'authenticated');
create policy "ai_providers_super" on public.ai_providers for all using (public.has_role(array['super_admin']::public.user_role[]));

create policy "ai_conv_owner" on public.ai_conversations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ai_msg_owner" on public.ai_messages for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ai_usage_select_owner_or_super" on public.ai_usage_logs
  for select using (user_id = auth.uid() or public.has_role(array['super_admin']::public.user_role[]));

-- Community
create policy "posts_read" on public.community_posts
  for select using (status = 'published' or author_id = auth.uid() or public.has_role(array['moderator','admin','super_admin']::public.user_role[]));
create policy "posts_insert" on public.community_posts for insert with check (author_id = auth.uid());
create policy "posts_update_owner_or_mod" on public.community_posts
  for update using (author_id = auth.uid() or public.has_role(array['moderator','admin','super_admin']::public.user_role[]));
create policy "posts_delete_owner_or_mod" on public.community_posts
  for delete using (author_id = auth.uid() or public.has_role(array['moderator','admin','super_admin']::public.user_role[]));

create policy "comments_read" on public.community_comments
  for select using (status = 'published' or author_id = auth.uid() or public.has_role(array['moderator','admin','super_admin']::public.user_role[]));
create policy "comments_insert" on public.community_comments for insert with check (author_id = auth.uid());
create policy "comments_mod" on public.community_comments
  for delete using (author_id = auth.uid() or public.has_role(array['moderator','admin','super_admin']::public.user_role[]));

create policy "reports_insert" on public.community_reports for insert with check (reporter_id = auth.uid());
create policy "reports_mod" on public.community_reports for all using (public.has_role(array['moderator','admin','super_admin']::public.user_role[]));

create policy "groups_read" on public.study_groups for select using (is_public = true or creator_id = auth.uid());
create policy "groups_insert" on public.study_groups for insert with check (creator_id = auth.uid());

-- Student tools & notifications
create policy "quizzes_read" on public.quizzes for select using (is_published = true or public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "quizzes_admin" on public.quizzes for all using (public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "attempts_owner" on public.quiz_attempts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notes_owner" on public.student_notes for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notifications_read" on public.notifications
  for select using (target_user_id is null or target_user_id = auth.uid() or public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "notifications_admin" on public.notifications for all using (public.has_role(array['admin','super_admin']::public.user_role[]));

create policy "tickets_owner_or_admin" on public.support_tickets
  for select using (user_id = auth.uid() or public.has_role(array['admin','super_admin']::public.user_role[]));
create policy "tickets_insert_owner" on public.support_tickets for insert with check (user_id = auth.uid());
create policy "tickets_update_admin" on public.support_tickets for update using (public.has_role(array['admin','super_admin']::public.user_role[]));

-- Audit & app_config
create policy "audit_super_read" on public.audit_logs for select using (public.has_role(array['super_admin']::public.user_role[]));
create policy "app_config_read" on public.app_config for select using (true);
create policy "app_config_super" on public.app_config for all using (public.has_role(array['super_admin']::public.user_role[]));

-- Seed Faculty of Arabic Language
insert into public.faculties (slug, name_ar, description, icon_key, sort_order)
values ('arabic-language', 'كلية اللغة العربية', 'النحو والصرف والبلاغة والأدب والعروض وفقه اللغة', 'menu_book', 1)
on conflict (slug) do nothing;
