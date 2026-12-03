import mongoose from "mongoose";
const schema = new mongoose.Schema({
  _id: String,
  name: String,
  description: String,
  course: String,
},
// read and write the modules collection imported in 6.1.4 (without this,
// Mongoose would use an empty "modulemodels" collection)
{ collection: "modules" });
export default schema;
