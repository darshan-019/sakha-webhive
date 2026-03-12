import express from "express";
import Mood from "../models/Mood.js";
import Post from "../models/Post.js";
import Booking from "../models/Booking.js";
import Activity from "../models/Activity.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Mood Stats
    const moods = await Mood.find({ userId }).sort({ date: 1 });
    const avgMood = moods.length > 0 
      ? (moods.reduce((sum, m) => sum + m.score, 0) / moods.length).toFixed(1)
      : 0;
    
    // Calculate streak
    let streak = 0;
    if (moods.length > 0) {
      const dates = moods.map(e => new Date(e.date).toDateString());
      const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(b) - new Date(a));
      
      const today = new Date().toDateString();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();

      if (uniqueDates[0] === today || uniqueDates[0] === yesterdayStr) {
        streak = 1;
        for (let i = 0; i < uniqueDates.length - 1; i++) {
          const d1 = new Date(uniqueDates[i]);
          const d2 = new Date(uniqueDates[i+1]);
          const diff = (d1 - d2) / (1000 * 60 * 60 * 24);
          if (diff === 1) streak++;
          else break;
        }
      }
    }

    // 2. Post Stats
    const posts = await Post.find({ userId });
    const totalPosts = posts.length;
    const totalLikesReceived = posts.reduce((sum, p) => sum + p.likes.length, 0);

    // 3. Booking Stats
    const bookings = await Booking.find({ userId });
    const totalSessions = bookings.length;
    const completedSessions = bookings.filter(b => b.status === 'completed').length;

    // 4. Activity Stats (Games & Time)
    const activities = await Activity.find({ userId });
    const gamesPlayed = activities.filter(a => a.type === 'game').length;
    const totalDurationSeconds = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
    const wellnessTimeHours = (totalDurationSeconds / 3600).toFixed(1);

    // 5. Activity Summary (Simplified for now using existing data)
    // We can treat mood logs and posts as activities
    const recentActivities = [
      ...moods.map(m => ({ type: 'Mood Log', name: `Feeling ${m.label}`, date: m.date, icon: m.emoji, xp: 10 })),
      ...posts.map(p => ({ type: 'Community Post', name: p.content.substring(0, 30) + '...', date: p.createdAt, icon: '💬', xp: 20 })),
      ...bookings.map(b => ({ type: 'Counseling', name: `Session with Counselor`, date: b.date, icon: '👨‍⚕️', xp: 100, status: b.status })),
      ...activities.map(a => ({ type: 'Activity', name: a.metadata.name || a.type, date: a.date, icon: a.type === 'game' ? '🎮' : '⏱️', xp: Math.floor(a.duration / 60) }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    // Calculate total XP
    const totalXP = (moods.length * 10) + (posts.length * 20) + (completedSessions * 100) + Math.floor(totalDurationSeconds / 60);
    const level = Math.floor(totalXP / 500) + 1;
    const xpInLevel = totalXP % 500;
    const xpToNextLevel = 500 - xpInLevel;

    res.json({
      mood: {
        avg: avgMood,
        history: moods.slice(-14),
        streak
      },
      posts: {
        total: totalPosts,
        likes: totalLikesReceived
      },
      sessions: {
        total: totalSessions,
        completed: completedSessions
      },
      activities: {
        gamesPlayed,
        wellnessTimeHours
      },
      xp: {
        total: totalXP,
        level,
        xpInLevel,
        xpToNextLevel,
        progress: (xpInLevel / 500 * 100).toFixed(0)
      },
      recentActivities
    });
  } catch (error) {
    console.error("Progress fetch error:", error);
    res.status(500).json({ error: "Failed to fetch progress data" });
  }
});

export default router;
