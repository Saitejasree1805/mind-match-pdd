-- Mind Match: Neural Odyssey Expansion Migration
-- Run in Supabase SQL Editor. All tables are additive and backward-compatible.

create table if not exists public.player_odyssey_state (
  user_id uuid primary key references public.users(id) on delete cascade,
  xp integer not null default 0,
  level integer not null default 1,
  prestige integer not null default 0,
  season_xp integer not null default 0,
  season_level integer not null default 1,
  ranked_elo integer not null default 1000,
  ranked_tier text not null default 'Bronze',
  active_title text not null default 'Neural Initiate',
  intro_seen boolean not null default false,
  story_chapter integer not null default 0,
  avatar jsonb not null default '{"gender":"cyber-f","armor":"neon-shell","hair":"prism-cut","color":"#00E5FF","skin":"chrome-pulse"}'::jsonb,
  unlocked_cosmetics jsonb not null default '["neon-shell","prism-cut","chrome-pulse","Neural Initiate"]'::jsonb,
  equipped_companion text,
  companions jsonb not null default '{"ECHO":{"unlocked":true,"level":1,"xp":0}}'::jsonb,
  skill_tree jsonb not null default '[]'::jsonb,
  missions_progress jsonb not null default '{}'::jsonb,
  claimed_missions jsonb not null default '[]'::jsonb,
  claimed_season_rewards jsonb not null default '[]'::jsonb,
  equipped_powers jsonb not null default '["sonar_pulse","chrono_anchor"]'::jsonb,
  power_levels jsonb not null default '{"sonar_pulse":1,"chrono_anchor":1,"static_interference":0,"phase_shift":0,"memory_shield":0,"quantum_reveal":0}'::jsonb,
  settings jsonb not null default '{"sfxVolume":1,"musicVolume":0.5,"hapticsEnabled":true,"reducedMotion":false}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.boss_battle_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  boss_id text not null,
  victory boolean not null,
  damage_dealt integer not null default 0,
  phases_cleared integer not null default 0,
  time_ms integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.world_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  title text not null,
  description text not null,
  reward_multiplier real not null default 1.5,
  is_active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

create table if not exists public.clans (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  tag text unique not null,
  description text not null default '',
  leader_id uuid references public.users(id) on delete set null,
  total_points integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.clan_members (
  id uuid primary key default gen_random_uuid(),
  clan_id uuid references public.clans(id) on delete cascade,
  user_id uuid unique references public.users(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now()
);

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  friend_id uuid references public.users(id) on delete cascade,
  status text not null default 'accepted',
  created_at timestamptz not null default now(),
  unique(user_id, friend_id)
);

create table if not exists public.match_history (
  id uuid primary key default gen_random_uuid(),
  room_code text not null,
  mode text not null default 'casual',
  winner_id uuid references public.users(id) on delete set null,
  host_name text not null,
  guest_name text not null,
  host_score integer not null default 0,
  guest_score integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_boss_user on public.boss_battle_results (user_id, created_at desc);
create index if not exists idx_world_events_active on public.world_events (is_active, ends_at);
create index if not exists idx_match_history_created on public.match_history (created_at desc);

-- Seed an active World Event if empty
insert into public.world_events (event_type, title, description, reward_multiplier, is_active, ends_at)
select 'DOUBLE_SHARD_WEEKEND', 'Neural Surge: Double Shard Flux', 'All Expeditions & Mini-Games grant +50% bonus Neural Shards and Season XP.', 1.5, true, now() + interval '14 days'
where not exists (select 1 from public.world_events);

-- RLS Policies (backend service_role bypasses, user-specific policies for safety)
alter table public.player_odyssey_state enable row level security;
alter table public.boss_battle_results enable row level security;
alter table public.world_events enable row level security;
alter table public.clans enable row level security;
alter table public.clan_members enable row level security;
alter table public.friendships enable row level security;
alter table public.match_history enable row level security;
alter table public.audit_logs enable row level security;

grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on all tables in schema public to postgres, service_role;
grant all on all sequences in schema public to postgres, service_role;
