import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "counsellor", "admin"], required: true, default: "user" },
    status: { type: String, enum: ["verified", "pending", "rejected", "suspended"], default: "verified" },
    username: { type: String, unique: true, sparse: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String },
    ageRange: { type: String },
    university: { type: String },
    yearOfStudy: { type: String },
    about: { type: String },
    specialisation: { type: String },
    licenceNumber: { type: String }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.hashPassword = async function (password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export default mongoose.model("User", userSchema);
