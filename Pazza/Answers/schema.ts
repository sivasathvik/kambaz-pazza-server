// ===== OWNER: P3 =====
// Same shape as the Phase 1 answers.json, with createdAt in place of daysAgo + time.
import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    _id: String,
    post: { type: String, required: true },
    author: { type: String, required: true },
    authorRole: { type: String, enum: ["STUDENT", "INSTRUCTOR"], required: true },
    text: String, // HTML from the rich text editor
    createdAt: String,
  },
  { collection: "answers" },
);
export default answerSchema;
