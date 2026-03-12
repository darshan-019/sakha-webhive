import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB } from "./lib/db.js";
import authRouter from "./routes/auth.js";
import adminRouter from "./routes/admin.js";
import moodRouter from "./routes/mood.js";
import bookingRouter from "./routes/booking.js";
import postRouter from "./routes/post.js";
import progressRouter from "./routes/progress.js";
import activityRouter from "./routes/activity.js";
import notificationRouter from "./routes/notification.js";
import userRouter from "./routes/user.js";
import journalRouter from "./routes/journal.js";

dotenv.config();

const app = express();

app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, name: "sakha-backend", version: "1.0.0" });
});

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/mood", moodRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/posts", postRouter);
app.use("/api/progress", progressRouter);
app.use("/api/activities", activityRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/user", userRouter);
app.use("/api/journal", journalRouter);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {});
  })
  .catch((e) => {
    process.exit(1);
  });
