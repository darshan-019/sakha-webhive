import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    counselorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["chat", "video"], required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    time: { type: String, required: true }, // Format: HH:MM AM/PM
    status: { type: String, enum: ["upcoming", "completed", "cancelled"], default: "upcoming" },
    price: { type: Number, required: true }
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
