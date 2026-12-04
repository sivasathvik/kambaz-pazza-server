// ===== OWNER: P2 =====
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("PostModel", schema);
export default model;
