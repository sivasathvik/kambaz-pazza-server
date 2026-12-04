// ===== OWNER: P3 =====
// Same shape as the Phase 1 followups.json. A discussion has parent: null;
// a reply's parent is the id of the discussion or reply it answers.
import mongoose from "mongoose";

const followupSchema = new mongoose.Schema(
  {
    _id: String,
    post: { type: String, required: true },
    parent: { type: String, default: null },
    author: { type: String, required: true },
    text: String,
    resolved: { type: Boolean, default: false },
    createdAt: String,
  },
  { collection: "followups" },
);
export default followupSchema;
