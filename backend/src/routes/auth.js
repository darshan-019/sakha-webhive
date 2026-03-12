import { Router } from "express";
import User from "../models/User.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: sanitize(req.user) });
});

router.get("/counselors", requireAuth, async (req, res) => {
  try {
    const counselors = await User.find({ role: "counsellor", status: "verified" });
    res.json(counselors.map(c => sanitize(c)));
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { role, username, email, password, ageRange, name, specialisation, licenceNumber } = req.body || {};
    if (!password) return res.status(400).json({ error: "Password required" });
    const r = role || "user";

    if (r === "user") {
      if (!username) return res.status(400).json({ error: "Username required" });
      const exists = await User.findOne({ username: username.toLowerCase() });
      if (exists) return res.status(409).json({ error: "Username taken" });
      const passwordHash = await User.hashPassword(password);
      const user = await User.create({
        role: "user",
        username: username.toLowerCase(),
        passwordHash,
        ageRange
      });
      const token = signToken(user);
      return res.status(201).json({ token, user: sanitize(user) });
    }

    if (r === "counsellor") {
      if (!email || !name) return res.status(400).json({ error: "Email and name required" });
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) return res.status(409).json({ error: "Email taken" });
      const passwordHash = await User.hashPassword(password);
      const user = await User.create({
        role: "counsellor",
        status: "pending",
        email: email.toLowerCase(),
        name,
        specialisation,
        licenceNumber,
        passwordHash
      });
      const token = signToken(user);
      return res.status(201).json({ token, user: sanitize(user) });
    }

    if (r === "admin") {
      return res.status(403).json({ error: "Admin creation not allowed" });
    }

    return res.status(400).json({ error: "Invalid role" });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { role, username, email, password } = req.body || {};
    if (!password) return res.status(400).json({ error: "Password required" });
    const r = role || "user";

    if (r === "user") {
      if (!username) return res.status(400).json({ error: "Username required" });
      const user = await User.findOne({ role: "user", username: username.toLowerCase() });
      if (!user) return res.status(401).json({ error: "Invalid credentials" });
      const ok = await user.comparePassword(password);
      if (!ok) return res.status(401).json({ error: "Invalid credentials" });
      const token = signToken(user);
      return res.json({ token, user: sanitize(user) });
    }

    if (r === "counsellor") {
      if (!email) return res.status(400).json({ error: "Email required" });
      const user = await User.findOne({ role: "counsellor", email: email.toLowerCase() });
      if (!user) return res.status(401).json({ error: "Invalid credentials" });
      if (user.status && user.status !== "verified") {
        return res.status(403).json({ error: "Your application is not approved yet" });
      }
      const ok = await user.comparePassword(password);
      if (!ok) return res.status(401).json({ error: "Invalid credentials" });
      const token = signToken(user);
      return res.json({ token, user: sanitize(user) });
    }

    if (r === "admin") {
      const adminEmail = process.env.ADMIN_EMAIL || "admin@sakha.health";
      const adminPass = process.env.ADMIN_PASSWORD || "admin123";
      if (!email) return res.status(400).json({ error: "Email required" });
      if (email.toLowerCase() !== adminEmail.toLowerCase() || password !== adminPass) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      let admin = await User.findOne({ role: "admin", email: adminEmail.toLowerCase() });
      if (!admin) {
        const passwordHash = await User.hashPassword(adminPass);
        admin = await User.create({ role: "admin", email: adminEmail.toLowerCase(), passwordHash, name: "Admin" });
      }
      const token = signToken(admin);
      return res.json({ token, user: sanitize(admin) });
    }

    return res.status(400).json({ error: "Invalid role" });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
});

function sanitize(u) {
  return {
    id: u._id.toString(),
    role: u.role,
    username: u.username,
    email: u.email,
    name: u.name,
    ageRange: u.ageRange,
    specialisation: u.specialisation,
    licenceNumber: u.licenceNumber,
    createdAt: u.createdAt
  };
}

export default router;
