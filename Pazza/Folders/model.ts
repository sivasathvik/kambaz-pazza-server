// ===== OWNER: P1 =====
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("FolderModel", schema);
export default model;
