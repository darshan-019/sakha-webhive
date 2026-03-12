import express from "express";
import Activity from "../models/Activity.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Log a new activity (time spent, game played, etc.)
router.post("/log", requireAuth, async (req, res) => {
  try {
    const { type, duration, metadata } = req.body;
    if (!type) return res.status(400).json({ error: "Activity type is required" });

    const activity = new Activity({
      userId: req.user._id,
      type,
      duration: duration || 0,
      metadata: metadata || {}
    });

    await activity.save();
    res.status(201).json(activity);
  } catch (error) {
    console.error("Activity log error:", error);
    res.status(500).json({ error: "Failed to log activity" });
  }
});

// Heartbeat endpoint to update duration of ongoing activity
router.post("/heartbeat", requireAuth, async (req, res) => {
  try {
    const { activityId, increment } = req.body;
    if (!activityId) return res.status(400).json({ error: "Activity ID required" });

    const activity = await Activity.findOneAndUpdate(
      { _id: activityId, userId: req.user._id },
      { $inc: { duration: increment || 30 } }, // default 30s increment
      { new: true }
    );

    if (!activity) return res.status(404).json({ error: "Activity not found" });
    res.json(activity);
  } catch (error) {
    res.status(500).json({ error: "Heartbeat failed" });
  }
});

export default router;
