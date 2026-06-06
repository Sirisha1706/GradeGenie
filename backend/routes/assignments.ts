import { Router, Request, Response } from "express";
import Assignment from "../models/Assignment";

const router = Router();

// Create new assignment
router.post("/", async (req: Request, res: Response) => {
  try {
    const { creatorId, courseId, title, description, rubric, dueDate, status } = req.body;

    if (!creatorId || !title || !description || !rubric || !Array.isArray(rubric)) {
      return res.status(400).json({ error: "Missing required fields or rubric is not an array" });
    }

    const assignment = new Assignment({
      creatorId,
      courseId: courseId || undefined,
      title,
      description,
      rubric,
      dueDate: dueDate || undefined,
      status: status || "active",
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
    const { creatorId, courseId } = req.query;
    const filter: any = {};
    if (creatorId) filter.creatorId = creatorId;
    if (courseId) filter.courseId = courseId;
    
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

// Update assignment by ID
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { title, description, rubric, courseId, dueDate, status } = req.body;
    
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (rubric && Array.isArray(rubric)) assignment.rubric = rubric;
    
    assignment.courseId = courseId || undefined;
    assignment.dueDate = dueDate || undefined;
    if (status) assignment.status = status;

    await assignment.save();
    return res.json(assignment);
  } catch (error: any) {
    console.error("Update assignment error:", error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
