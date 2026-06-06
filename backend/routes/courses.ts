import { Router, Request, Response } from "express";
import Course from "../models/Course";
import Assignment from "../models/Assignment";

const router = Router();

// Generate syllabus using Python AI service
router.post("/generate-syllabus", async (req: Request, res: Response) => {
  try {
    const { prompt, additionalInfo } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Missing required field: prompt" });
    }

    const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const aiRes = await fetch(`${aiServiceUrl}/generate-syllabus`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        additional_info: additionalInfo || ""
      })
    });

    if (aiRes.ok) {
      const data = await aiRes.json();
      return res.json(data);
    } else {
      const errText = await aiRes.text();
      console.error("AI service syllabus error:", errText);
      return res.status(502).json({ error: `AI Service Error: ${errText}` });
    }
  } catch (error: any) {
    console.error("Syllabus generation route error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Create new course
router.post("/", async (req: Request, res: Response) => {
  try {
    const { creatorId, title, department, description, studentsCount } = req.body;

    if (!creatorId || !title || !department || !description) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Default or mock students count between 15 and 35 if not provided
    const finalStudentsCount = studentsCount !== undefined 
      ? Number(studentsCount) 
      : Math.floor(Math.random() * 21) + 15;

    const course = new Course({
      creatorId,
      title,
      department,
      description,
      studentsCount: finalStudentsCount,
    });

    await course.save();
    return res.status(201).json(course);
  } catch (error: any) {
    console.error("Create course error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Get all courses for an educator
router.get("/", async (req: Request, res: Response) => {
  try {
    const creatorId = req.query.creatorId;
    if (!creatorId) {
      return res.status(400).json({ error: "creatorId is required" });
    }

    const courses = await Course.find({ creatorId }).sort({ createdAt: -1 });
    
    // Enrich with dynamic assignments count
    const enrichedCourses = await Promise.all(
      courses.map(async (course) => {
        const assignmentsCount = await Assignment.countDocuments({ courseId: course._id });
        return {
          ...course.toObject(),
          assignmentsCount,
        };
      })
    );

    return res.json(enrichedCourses);
  } catch (error: any) {
    console.error("Get courses error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Get course by ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    const assignmentsCount = await Assignment.countDocuments({ courseId: course._id });
    return res.json({
      ...course.toObject(),
      assignmentsCount,
    });
  } catch (error: any) {
    console.error("Get course by ID error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Delete course
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    // Set courseId to null/undefined on associated assignments
    await Assignment.updateMany({ courseId: req.params.id }, { $unset: { courseId: "" } });
    return res.json({ message: "Course deleted successfully" });
  } catch (error: any) {
    console.error("Delete course error:", error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
