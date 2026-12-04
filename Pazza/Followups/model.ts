// ===== OWNER: P3 =====
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("FollowupModel", schema);
export default model;
