import mongoose, { Schema, Document } from "mongoose";

export interface IRubricItem {
  criteriaName: string;
  maxPoints: number;
  description: string;
}

export interface IAssignment extends Document {
  creatorId: mongoose.Types.ObjectId;
  courseId?: mongoose.Types.ObjectId;
  title: string;
  description: string;
  rubric: IRubricItem[];
  dueDate?: Date;
  status: "active" | "draft" | "archived";
  createdAt: Date;
}

const RubricItemSchema: Schema = new Schema({
  criteriaName: { type: String, required: true },
  maxPoints: { type: Number, required: true },
  description: { type: String, required: true },
});

const AssignmentSchema: Schema = new Schema({
  creatorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course" },
  title: { type: String, required: true },
  description: { type: String, required: true },
  rubric: [RubricItemSchema],
  dueDate: { type: Date },
  status: { type: String, enum: ["active", "draft", "archived"], default: "active" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Assignment || mongoose.model<IAssignment>("Assignment", AssignmentSchema);
