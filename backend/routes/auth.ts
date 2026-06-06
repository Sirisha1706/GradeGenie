import { Router, Request, Response } from "express";
import User from "../models/User";

const router = Router();

// Register educator
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
    
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Use Bun's native password hashing
    const passwordHash = await Bun.password.hash(password);

    const user = new User({
      email,
      passwordHash,
      name,
    });

    await user.save();
    return res.status(201).json({
      message: "User registered successfully",
      user: { id: user._id, email: user.email, name: user.name },
    });
  } catch (error: any) {
    console.error("Register error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Login educator
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Missing email or password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Use Bun's native password verify
    const isMatch = await Bun.password.verify(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    return res.json({
      message: "Logged in successfully",
      user: { id: user._id, email: user.email, name: user.name },
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
