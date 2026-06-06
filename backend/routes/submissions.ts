import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Submission from "../models/Submission";
import Assignment from "../models/Assignment";

const router = Router();

// Configure Multer for file uploads
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Avoid collisions and preserve original name
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Helper: Infer student name from file name (e.g., "John_Doe_Essay.pdf" -> "John Doe")
function inferStudentName(filename: string): string {
  // Strip unique suffix if present (e.g. "123456789-John_Doe_Essay.pdf" -> "John_Doe_Essay.pdf")
  let cleanName = filename.replace(/^\d+-\d+-/, "");
  // Remove extension
  cleanName = cleanName.substring(0, cleanName.lastIndexOf(".")) || cleanName;
  // Replace underscores or hyphens with spaces
  cleanName = cleanName.replace(/[_-]/g, " ");
  // Capitalize words
  return cleanName
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Bulk Upload Submissions
router.post("/upload", upload.array("files"), async (req: Request, res: Response) => {
  try {
    const { assignmentId } = req.body;
    const files = req.files as Express.Multer.File[];

    if (!assignmentId || !files || files.length === 0) {
      return res.status(400).json({ error: "Missing assignmentId or files" });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    const createdSubmissions = [];

    for (const file of files) {
      const studentName = inferStudentName(file.originalname);
      let content = "";

      // Extract text content based on file type
      const extractableMimeTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "application/vnd.ms-powerpoint",
        "image/png",
        "image/jpeg",
        "image/jpg",
        "image/webp"
      ];

      const lowerFilename = file.originalname.toLowerCase();
      const isExtractableExt = 
        lowerFilename.endsWith(".docx") || 
        lowerFilename.endsWith(".pptx") || 
        lowerFilename.endsWith(".ppt") || 
        lowerFilename.match(/\.(png|jpe?g|webp)$/i);

      if (file.mimetype === "text/plain") {
        // Read plain text file using Bun's native Bun.file
        content = await Bun.file(file.path).text();
      } else if (extractableMimeTypes.includes(file.mimetype) || isExtractableExt) {
        // PDF, DOCX, PPT, and Image files will have text extracted by forwarding to the Python AI service
        try {
          const formData = new FormData();
          const fileBuffer = await Bun.file(file.path).arrayBuffer();
          const fileBlob = new Blob([fileBuffer], { type: file.mimetype });
          formData.append("file", fileBlob, file.originalname);

          const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
          const extractResponse = await fetch(`${aiServiceUrl}/extract-text`, {
            method: "POST",
            body: formData,
          });

          if (extractResponse.ok) {
            const extractData = await extractResponse.json() as { text: string };
            content = extractData.text;
          } else {
            console.error(`Failed to extract text from file ${file.originalname}:`, await extractResponse.text());
            content = `[Error extracting text from ${file.originalname}. Please verify Python AI service is running.]`;
          }
        } catch (err) {
          console.error(`Error connecting to AI service for text extraction:`, err);
          content = `[Error connecting to text extraction service.]`;
        }
      } else {
        // Fallback for other files
        content = `[Unsupported file format: ${file.originalname}]`;
      }

      const submission = new Submission({
        assignmentId,
        studentName,
        content,
        originalFile: file.filename,
        status: "pending",
      });

      await submission.save();
      createdSubmissions.push(submission);
    }

    return res.status(201).json(createdSubmissions);
  } catch (error: any) {
    console.error("Bulk upload error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Get submissions for an assignment
router.get("/assignment/:assignmentId", async (req: Request, res: Response) => {
  try {
    const submissions = await Submission.find({ assignmentId: req.params.assignmentId }).sort({ createdAt: -1 });
    return res.json(submissions);
  } catch (error: any) {
    console.error("Get submissions error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Single Submission Detail
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }
    return res.json(submission);
  } catch (error: any) {
    console.error("Get submission detail error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Trigger Grading for a Submission
router.post("/:id/grade", async (req: Request, res: Response) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    const assignment = await Assignment.findById(submission.assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    submission.status = "grading";
    await submission.save();

    // Trigger Python AI service grading
    const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    
    const gradeResponse = await fetch(`${aiServiceUrl}/grade`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        assignment_title: assignment.title,
        assignment_description: assignment.description,
        rubric: assignment.rubric,
        submission_content: submission.content,
      }),
    });

    if (!gradeResponse.ok) {
      const errorText = await gradeResponse.text();
      submission.status = "pending";
      await submission.save();
      return res.status(502).json({ error: `AI Grading service returned error: ${errorText}` });
    }

    const gradingData = await gradeResponse.json() as {
      isRelevant: boolean;
      totalScore: number;
      maxScore: number;
      overallComments: string;
      criteriaScores: any[];
      inlineComments: any[];
    };

    if (!gradingData.isRelevant) {
      submission.status = "rejected";
      submission.isRelevant = false;
      submission.gradingResult = {
        totalScore: 0,
        maxScore: gradingData.maxScore || 100,
        overallComments: gradingData.overallComments || "Submission was auto-rejected because it is off-topic or inappropriate for this assignment.",
        criteriaScores: gradingData.criteriaScores || [],
        inlineComments: [],
      };
    } else {
      submission.status = "graded";
      submission.isRelevant = true;
      submission.gradingResult = {
        totalScore: gradingData.totalScore,
        maxScore: gradingData.maxScore,
        overallComments: gradingData.overallComments,
        criteriaScores: gradingData.criteriaScores,
        inlineComments: gradingData.inlineComments,
      };
    }

    await submission.save();
    return res.json(submission);
  } catch (error: any) {
    console.error("Grading trigger error:", error);
    try {
      const submission = await Submission.findById(req.params.id);
      if (submission) {
        submission.status = "pending";
        await submission.save();
      }
    } catch (_) {}
    return res.status(500).json({ error: error.message });
  }
});

// Download student original file
router.get("/:id/download", async (req: Request, res: Response) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    const filePath = path.join(uploadDir, submission.originalFile);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File not found on server" });
    }

    return res.download(filePath, submission.originalFile.replace(/^\d+-\d+-/, ""));
  } catch (error: any) {
    console.error("Download error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Override grading results manually
router.put("/:id/override", async (req: Request, res: Response) => {
  try {
    const { gradingResult } = req.body;
    if (!gradingResult) {
      return res.status(400).json({ error: "Missing gradingResult in body" });
    }

    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    submission.gradingResult = gradingResult;
    if (submission.status === "rejected") {
      submission.status = "graded";
      submission.isRelevant = true;
    }
    
    await submission.save();
    return res.json(submission);
  } catch (error: any) {
    console.error("Save overrides error:", error);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
