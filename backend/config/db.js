import { createClient } from '@supabase/supabase-js';

export let supabase = null;
export let hasSectorProgressTable = false;

// In-memory fallback for sector_progress when the table hasn't been migrated yet
export const fallbackSectorProgress = new Map();

export const mapSupabaseUser = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    username: row.username,
    email: row.email,
    password: row.password,
    isGuest: row.is_guest,
    avatarSeed: row.avatar_seed,
    theme: row.theme,
    cardTheme: row.card_theme,
    soundEnabled: row.sound_enabled,
    role: row.role,
    stats: row.stats,
    achievementsUnlocked: row.achievements_unlocked || [],
    dailyStreak: row.daily_streak || { count: 0, lastActive: null },
    createdAt: row.created_at
  };
};

export const connectDB = async () => {
  const sbUrl = process.env.SUPABASE_URL;
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!sbUrl || !sbKey || sbUrl.includes('your-project') || sbKey.includes('your_service_role_key')) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env');
  }

  const normalizedUrl = new URL(sbUrl.trim()).origin;
  const client = createClient(normalizedUrl, sbKey.trim(), {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const { error } = await client.from('users').select('id').limit(1);
  if (error) {
    throw new Error(`Supabase connection failed: ${error.message}`);
  }

  const { error: sectorErr } = await client.from('sector_progress').select('id').limit(1);
  if (!sectorErr) {
    hasSectorProgressTable = true;
  } else {
    console.warn('⚠️ sector_progress table not yet migrated in Supabase; using safe in-memory fallback for expeditions.');
  }

  supabase = client;
  console.log('✅ Supabase connected successfully!');
};
