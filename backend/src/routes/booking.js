import { Router } from "express";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Book a session
router.post("/", requireAuth, async (req, res) => {
  try {
    const { counselorId, type, date, time, price } = req.body;
    if (!counselorId || !type || !date || !time || price === undefined) {
      return res.status(400).json({ error: "Missing required booking details" });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      counselorId,
      type,
      date,
      time,
      price
    });

    res.status(201).json(booking);
  } catch (e) {
    console.error("Booking error:", e);
    res.status(500).json({ error: "Server error" });
  }
});

// Get user's bookings
router.get("/user", requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate("counselorId", "name email specialisation")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// Get counselor's bookings
router.get("/counselor", requireAuth, async (req, res) => {
  try {
    if (req.user.role !== "counsellor") {
      return res.status(403).json({ error: "Only counselors can view these sessions" });
    }
    const bookings = await Booking.find({ counselorId: req.user._id })
      .populate("userId", "name username ageRange")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
