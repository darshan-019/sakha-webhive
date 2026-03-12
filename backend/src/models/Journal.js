import mongoose from "mongoose";

const journalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["text", "voice"], required: true },
    mood: { type: String, required: true },
    text: { type: String },
    audio: { type: String }, // Base64 for simplicity as requested or URL if using storage
    duration: { type: Number }, // for voice entries
    date: { type: Date, default: Date.now },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// Index for quick queries
journalSchema.index({ userId: 1, date: -1 });

export default mongoose.model("Journal", journalSchema);
