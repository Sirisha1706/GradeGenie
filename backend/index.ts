import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./db";
import authRoutes from "./routes/auth";
import assignmentRoutes from "./routes/assignments";
import submissionRoutes from "./routes/submissions";
import courseRoutes from "./routes/courses";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/courses", courseRoutes);

// Health Check
app.get("/health", (req, res) => {
  res.json({ status: "healthy", runtime: "bun", timestamp: new Date() });
});

// Connect DB and Start Server
async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Express server running with Bun on http://localhost:${PORT}`);
  });
}

start();
