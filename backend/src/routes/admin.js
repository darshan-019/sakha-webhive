import { Router } from "express";
import User from "../models/User.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { sendCounselorApprovalEmail, sendCounselorRejectionEmail } from "../lib/email.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.post("/counselors/:id/approve", async (req, res) => {
  try {
    const id = req.params.id;
    const u = await User.findById(id);
    if (!u || u.role !== "counsellor") return res.status(404).json({ error: "Counsellor not found" });
    u.status = "verified";
    await u.save();
    let emailSent = false;
    let error = "";
    if (u.email) {
      try {
        await sendCounselorApprovalEmail(u.email, u.name || "Counsellor");
        emailSent = true;
      } catch (e) {
        error = e?.message || "Email send failed";
      }
    }
    return res.json({ ok: true, emailSent, error });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/counselors/:id/reject", async (req, res) => {
  try {
    const id = req.params.id;
    const { reason } = req.body || {};
    const u = await User.findById(id);
    if (!u || u.role !== "counsellor") return res.status(404).json({ error: "Counsellor not found" });
    u.status = "rejected";
    await u.save();
    let emailSent = false;
    let error = "";
    if (u.email) {
      try {
        await sendCounselorRejectionEmail(u.email, u.name || "Counsellor", reason || "");
        emailSent = true;
      } catch (e) {
        error = e?.message || "Email send failed";
      }
    }
    return res.json({ ok: true, emailSent, error });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/counselors/notify", async (req, res) => {
  try {
    const { email, type, reason, name } = req.body || {};
    if (!email || !type) return res.status(400).json({ error: "Missing email or type" });
    let emailSent = false;
    let error = "";
    if (type === "approve") {
      try { await sendCounselorApprovalEmail(email, name || "Counsellor"); emailSent = true; } catch (e) { error = e?.message || "Email send failed"; }
      return res.json({ ok: true, emailSent, error });
    } else if (type === "reject") {
      try { await sendCounselorRejectionEmail(email, name || "Counsellor", reason || ""); emailSent = true; } catch (e) { error = e?.message || "Email send failed"; }
      return res.json({ ok: true, emailSent, error });
    }
    return res.status(400).json({ error: "Invalid type" });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const userCount = await User.countDocuments({ role: "user" });
    const counsellorCount = await User.countDocuments({ role: "counsellor" });
    const verifiedCounsellorCount = await User.countDocuments({ role: "counsellor", status: "verified" });
    
    // In a real app, we'd count sessions, mood entries etc.
    // For now, let's return user and counsellor counts
    res.json({
      users: userCount,
      counsellors: counsellorCount,
      verifiedCounsellors: verifiedCounsellorCount
    });
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
