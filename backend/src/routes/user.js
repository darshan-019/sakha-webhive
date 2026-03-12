import express from "express";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Get user profile
router.get("/profile", requireAuth, async (req, res) => {
  try {
    // Return all user data except the passwordHash
    const user = await User.findById(req.user._id).select("-passwordHash");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
});

// Update user profile
router.put("/profile", requireAuth, async (req, res) => {
  try {
    const { name, username, ageRange, university, yearOfStudy, about } = req.body;
    
    // Create an update object dynamically based on what's provided
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (username !== undefined) updateData.username = username;
    if (ageRange !== undefined) updateData.ageRange = ageRange;
    if (university !== undefined) updateData.university = university;
    if (yearOfStudy !== undefined) updateData.yearOfStudy = yearOfStudy;
    if (about !== undefined) updateData.about = about;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-passwordHash"); // Fixed from -password to -passwordHash

    if (!updatedUser) return res.status(404).json({ error: "User not found" });
    res.json(updatedUser);
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ error: "Failed to update user profile" });
  }
});

export default router;
