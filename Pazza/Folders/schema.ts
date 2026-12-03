// ===== OWNER: P1 =====
// Same shape as the Phase 1 folders.json: { _id, course, name }.
import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, required: true },
    name: { type: String, required: true },
  },
  { collection: "folders" },
);
export default folderSchema;
