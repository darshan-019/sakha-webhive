import express from "express";
import Journal from "../models/Journal.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Get all journal entries for the current user
router.get("/", requireAuth, async (req, res) => {
  try {
    const entries = await Journal.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
});

// Create a new journal entry
router.post("/", requireAuth, async (req, res) => {
  try {
    const { type, mood, text, audio, duration } = req.body;
    
    if (!type || !mood) {
      return res.status(400).json({ error: "Type and mood are required" });
    }

    const newEntry = new Journal({
      userId: req.user._id,
      type,
      mood,
      text,
      audio,
      duration
    });

    await newEntry.save();
    res.status(201).json(newEntry);
  } catch (error) {
    console.error("Journal creation error:", error);
    res.status(500).json({ error: "Failed to create journal entry" });
  }
});

// Delete a journal entry
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const entry = await Journal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ error: "Entry not found" });
    res.json({ message: "Entry deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete entry" });
  }
});

export default router;
