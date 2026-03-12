import { Router } from "express";
import Mood from "../models/Mood.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Save new mood entry
router.post("/", requireAuth, async (req, res) => {
  try {
    const { score, emoji, label, note, triggers } = req.body;
    if (!score || !emoji || !label) {
      return res.status(400).json({ error: "Required fields missing" });
    }
    const mood = await Mood.create({
      userId: req.user._id,
      score,
      emoji,
      label,
      note,
      triggers: triggers || []
    });
    res.status(201).json(mood);
  } catch (e) {
    console.error("Mood creation error:", e);
    res.status(500).json({ error: "Server error" });
  }
});

// Get user's mood history
router.get("/history", requireAuth, async (req, res) => {
  try {
    const history = await Mood.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(history);
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// Get mood stats for dashboard (last 7 days, averages, streaks)
router.get("/stats", requireAuth, async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const stats = await Mood.find({ 
      userId: req.user._id,
      date: { $gte: sevenDaysAgo } 
    }).sort({ date: 1 });

    const allEntries = await Mood.find({ userId: req.user._id });
    
    // Average mood
    const avgMood = allEntries.length > 0 
      ? (allEntries.reduce((sum, entry) => sum + entry.score, 0) / allEntries.length).toFixed(1)
      : 0;

    // Calculate streak (consecutive days)
    let streak = 0;
    if (allEntries.length > 0) {
      const dates = allEntries.map(e => new Date(e.date).toDateString());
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

    res.json({
      recent: stats,
      totalEntries: allEntries.length,
      avgMood,
      streak
    });
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
