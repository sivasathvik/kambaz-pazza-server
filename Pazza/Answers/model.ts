// ===== OWNER: P3 =====
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("AnswerModel", schema);
export default model;
