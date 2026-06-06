import mongoose, { Schema, Document } from "mongoose";

export interface IInlineComment {
  line: number;
  text: string;
  type: "error" | "warning" | "praise" | "suggestion";
}

export interface ICriteriaScore {
  criteriaName: string;
  score: number;
  comment: string;
}

export interface IGradingResult {
  totalScore: number;
  maxScore: number;
  overallComments: string;
  criteriaScores: ICriteriaScore[];
  inlineComments: IInlineComment[];
}

export interface ISubmission extends Document {
  assignmentId: mongoose.Types.ObjectId;
  studentName: string;
  content: string;
  originalFile: string;
  status: "pending" | "grading" | "graded" | "rejected";
  isRelevant: boolean;
  gradingResult?: IGradingResult;
  createdAt: Date;
}

const InlineCommentSchema: Schema = new Schema({
  line: { type: Number, required: true },
  text: { type: String, required: true },
  type: { type: String, enum: ["error", "warning", "praise", "suggestion"], default: "suggestion" },
});

const CriteriaScoreSchema: Schema = new Schema({
  criteriaName: { type: String, required: true },
  score: { type: Number, required: true },
  comment: { type: String, required: true },
});

const GradingResultSchema: Schema = new Schema({
  totalScore: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  overallComments: { type: String, required: true },
  criteriaScores: [CriteriaScoreSchema],
  inlineComments: [InlineCommentSchema],
});

const SubmissionSchema: Schema = new Schema({
  assignmentId: { type: Schema.Types.ObjectId, ref: "Assignment", required: true },
  studentName: { type: String, required: true },
  content: { type: String, required: true },
  originalFile: { type: String, required: true },
  status: { type: String, enum: ["pending", "grading", "graded", "rejected"], default: "pending" },
  isRelevant: { type: Boolean, default: true },
  gradingResult: GradingResultSchema,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Submission || mongoose.model<ISubmission>("Submission", SubmissionSchema);
