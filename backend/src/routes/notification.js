import express from "express";
import Mood from "../models/Mood.js";
import Post from "../models/Post.js";
import Booking from "../models/Booking.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/sidebar", requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Mood Badge: Show '1' if no mood logged today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const moodToday = await Mood.findOne({ userId, date: { $gte: today } });
    const moodBadge = moodToday ? "" : "1";

    // 2. Community Badge: New posts since last login or just a count of today's posts
    // For simplicity, let's count posts from the last 24 hours
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const newPosts = await Post.countDocuments({ createdAt: { $gte: yesterday } });
    const communityBadge = newPosts > 0 ? newPosts.toString() : "";

    // 3. Counseling Badge: Upcoming sessions
    const upcomingSessions = await Booking.countDocuments({ 
      userId, 
      date: { $gte: new Date() },
      status: 'upcoming'
    });
    const counselingBadge = upcomingSessions > 0 ? upcomingSessions.toString() : "";

    // 4. Games Badge: Fixed for now or could be 'new' games
    const gamesBadge = "2"; 

    res.json({
      mood: moodBadge,
      community: communityBadge,
      counseling: counselingBadge,
      games: gamesBadge
    });
  } catch (error) {
    console.error("Notification fetch error:", error);
    res.status(500).json({ error: "Failed to fetch notification counts" });
  }
});

export default router;
