import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["game", "breathing", "meditation", "session", "general"], required: true },
    duration: { type: Number, default: 0 }, // in seconds
    metadata: { type: Object, default: {} }, // e.g., { gameId: 'box-breathing' }
    date: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Index for quick queries
activitySchema.index({ userId: 1, date: -1 });

export default mongoose.model("Activity", activitySchema);
