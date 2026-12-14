import { supabase } from '../config/db.js';

// @desc    Get dashboard metrics & cognitive aggregate analytics
// @route   GET /api/admin/overview
// @access  Private/Admin
export const getAdminOverview = async (req, res) => {
  try {
    let avgAccuracy = 75;
    let avgRecall = 1200;

    const [{ count: usersCount }, { count: guestsCount }, { data: sessions }] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('is_guest', false),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('is_guest', true),
      supabase.from('game_sessions').select('ai_analytics')
    ]);

    const totalUsers = usersCount || 0;
    const totalGuests = guestsCount || 0;
    const totalGames = sessions?.length || 0;

    const withAnalytics = (sessions || []).filter(s => s.ai_analytics && s.ai_analytics.spatialAccuracy !== undefined);
    if (withAnalytics.length > 0) {
      const sumAccuracy = withAnalytics.reduce((sum, s) => sum + s.ai_analytics.spatialAccuracy, 0);
      const sumDelay = withAnalytics.reduce((sum, s) => sum + (s.ai_analytics.averageRecallDelay || 1200), 0);
      avgAccuracy = Math.round(sumAccuracy / withAnalytics.length);
      avgRecall = Math.round(sumDelay / withAnalytics.length);
    }

    res.json({
      success: true,
      metrics: {
        totalUsers,
        totalGuests,
        totalGames,
        avgAccuracy,
        avgRecall
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users and stats
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const { data: rows, error } = await supabase
      .from('users')
      .select('id, username, email, is_guest, role, stats, created_at')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);

    const list = (rows || []).map(u => ({
      _id: u.id,
      username: u.username,
      email: u.email,
      isGuest: u.is_guest,
      role: u.role,
      gamesPlayed: u.stats?.gamesPlayed || 0,
      points: u.stats?.points || 0,
      createdAt: u.created_at
    }));

    res.json({
      success: true,
      users: list
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Publish a new custom challenge
// @route   POST /api/admin/challenges
// @access  Private/Admin
export const publishChallenge = async (req, res) => {
  const { title, description, difficulty, targetTime, targetMoves, pointsReward } = req.body;

  if (!title || !description || !difficulty || !targetTime || !targetMoves) {
    return res.status(400).json({ success: false, message: 'Please enter all challenge parameters' });
  }

  try {
    const expiryDate = new Date();
    expiryDate.setHours(23, 59, 59, 999);

    const { data: row, error } = await supabase
      .from('challenges')
      .insert({
        title,
        description,
        difficulty,
        target_time: parseInt(targetTime),
        target_moves: parseInt(targetMoves),
        points_reward: parseInt(pointsReward) || 100,
        is_active: true,
        expiry_date: expiryDate.toISOString()
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);

    res.status(201).json({
      success: true,
      message: 'Challenge published successfully!',
      challenge: {
        _id: row.id,
        title: row.title,
        description: row.description,
        difficulty: row.difficulty,
        targetTime: row.target_time,
        targetMoves: row.target_moves,
        pointsReward: row.points_reward,
        isActive: row.is_active,
        expiryDate: row.expiry_date,
        createdAt: row.created_at
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw new Error(error.message);

    res.json({ success: true, message: 'User account purged successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
