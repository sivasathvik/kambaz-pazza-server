// ===== OWNER: P2 =====
// Same shape as the Phase 1 posts.json, with createdAt in place of daysAgo + time
// (Pazza/Database/index.ts converts the seed before it reaches MongoDB).
import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, required: true },
    type: { type: String, enum: ["QUESTION", "NOTE"], default: "QUESTION" },
    summary: { type: String, required: true },
    details: String,
    folders: [String],
    author: { type: String, required: true },
    visibility: { type: String, enum: ["ALL", "SELECTED"], default: "ALL" },
    visibleTo: [String],
    views: { type: Number, default: 0 },
    viewedBy: [String],
    createdAt: String,
  },
  { collection: "posts" },
);
export default postSchema;
