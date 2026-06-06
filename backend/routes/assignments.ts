import { Router, Request, Response } from "express";
import Assignment from "../models/Assignment";

const router = Router();

// Create new assignment
router.post("/", async (req: Request, res: Response) => {
  try {
    const { creatorId, title, description, rubric } = req.body;

    if (!creatorId || !title || !description || !rubric || !Array.isArray(rubric)) {
      return res.status(400).json({ error: "Missing required fields or rubric is not an array" });
    }

    const assignment = new Assignment({
      creatorId,
      title,
      description,
      rubric,
    });

    await assignment.save();
    return res.status(201).json(assignment);
  } catch (error: any) {
    console.error("Create assignment error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Get all assignments for an educator
router.get("/", async (req: Request, res: Response) => {
  try {
    const creatorId = req.query.creatorId;
    const filter = creatorId ? { creatorId } : {};
    
    const assignments = await Assignment.find(filter).sort({ createdAt: -1 });
    return res.json(assignments);
  } catch (error: any) {
    console.error("Get assignments error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Get assignment by ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }
    return res.json(assignment);
  } catch (error: any) {
    console.error("Get assignment by ID error:", error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
