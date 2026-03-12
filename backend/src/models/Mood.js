import mongoose from "mongoose";
import User from "./User.js";

const moodSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    score: { type: Number, required: true, min: 1, max: 10 },
    emoji: { type: String, required: true },
    label: { type: String, required: true },
    note: { type: String },
    triggers: [{ type: String }],
    date: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("Mood", moodSchema);
