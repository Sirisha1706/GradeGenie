import mongoose, { Schema, Document } from "mongoose";

export interface ICourse extends Document {
  creatorId: mongoose.Types.ObjectId;
  title: string;
  department: string;
  description: string;
  studentsCount: number;
  createdAt: Date;
}

const CourseSchema: Schema = new Schema({
  creatorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  department: { type: String, required: true },
  description: { type: String, required: true },
  studentsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Course || mongoose.model<ICourse>("Course", CourseSchema);
