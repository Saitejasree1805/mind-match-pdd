-- Mind Match PostgreSQL Schema for Supabase
-- Paste and run this entire script in your Supabase Dashboard -> SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Users Table
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  email text unique,
  password text,
  is_guest boolean not null default false,
  avatar_seed text not null default 'avatar-1',
  theme text not null default 'dark',
  card_theme text not null default 'neon-brain',
  sound_enabled boolean not null default true,
  role text not null default 'user',
  stats jsonb not null default '{
    "gamesPlayed": 0,
    "gamesWon": 0,
    "totalMoves": 0,
    "totalTime": 0,
    "avgCompletionTime": 0,
    "bestTimeEasy": 9999,
    "bestTimeMedium": 9999,
    "bestTimeHard": 9999,
    "bestScore": 0,
    "points": 0
  }'::jsonb,
  achievements_unlocked jsonb not null default '[]'::jsonb,
  daily_streak jsonb not null default '{"count": 0, "lastActive": null}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Game Sessions Table
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  difficulty text not null,
  moves integer not null,
  time_spent integer not null,
  score integer not null,
  flip_log jsonb not null default '[]'::jsonb,
  ai_analytics jsonb not null default '{}'::jsonb,
  is_multiplayer boolean not null default false,
  multiplayer_opponent_id text,
  created_at timestamptz not null default now()
);

-- 3. Scores (Leaderboard) Table
create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  username text not null,
  score integer not null,
  difficulty text not null,
  time_spent integer not null,
  moves integer not null,
  created_at timestamptz not null default now()
);

-- 4. Challenges Table
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  difficulty text not null,
  target_time integer not null,
  target_moves integer not null,
  points_reward integer not null default 100,
  is_active boolean not null default true,
  expiry_date timestamptz not null,
  created_at timestamptz not null default now()
);

-- 5. Sector Progress (Neural Expeditions) Table
create table if not exists public.sector_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  sector_id text not null,
  stars_earned integer not null default 0,
  best_time_ms integer not null default 999999,
  neural_shards integer not null default 0,
  unlocked_relics jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  unique(user_id, sector_id)
);

-- Helpful indexes
create index if not exists idx_scores_diff_score on public.scores (difficulty, score desc, time_spent asc);
create index if not exists idx_sessions_user_created on public.game_sessions (user_id, created_at desc);
create index if not exists idx_challenges_active_expiry on public.challenges (is_active, expiry_date);
create index if not exists idx_sector_progress_user on public.sector_progress (user_id, sector_id);

-- Seed default challenges if table is empty
insert into public.challenges (title, description, difficulty, target_time, target_moves, points_reward, is_active, expiry_date)
select 'Quick Reflexes', 'Complete an Easy game in under 20 seconds.', 'easy', 20, 12, 100, true, now() + interval '30 days'
where not exists (select 1 from public.challenges);

insert into public.challenges (title, description, difficulty, target_time, target_moves, points_reward, is_active, expiry_date)
select 'Mind over Grid', 'Complete a Medium game with fewer than 22 moves.', 'medium', 50, 22, 250, true, now() + interval '30 days'
where (select count(*) from public.challenges) = 1;

insert into public.challenges (title, description, difficulty, target_time, target_moves, points_reward, is_active, expiry_date)
select 'Grandmaster Recall', 'Match all cards on Hard difficulty with an AI Visual Accuracy above 85%.', 'hard', 120, 50, 500, true, now() + interval '30 days'
where (select count(*) from public.challenges) = 2;

-- Grant permissions for Supabase API roles & disable RLS (backend-only access)
alter table public.users disable row level security;
alter table public.game_sessions disable row level security;
alter table public.scores disable row level security;
alter table public.challenges disable row level security;
alter table public.sector_progress disable row level security;

grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on all tables in schema public to postgres, anon, authenticated, service_role;
grant all on all sequences in schema public to postgres, anon, authenticated, service_role;
