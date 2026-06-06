import mongoose, { Schema, Document } from "mongoose";

export interface IRubricItem {
  criteriaName: string;
  maxPoints: number;
  description: string;
}

export interface IAssignment extends Document {
  creatorId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  rubric: IRubricItem[];
  createdAt: Date;
}

const RubricItemSchema: Schema = new Schema({
  criteriaName: { type: String, required: true },
  maxPoints: { type: Number, required: true },
  description: { type: String, required: true },
});

const AssignmentSchema: Schema = new Schema({
  creatorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  rubric: [RubricItemSchema],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Assignment || mongoose.model<IAssignment>("Assignment", AssignmentSchema);
