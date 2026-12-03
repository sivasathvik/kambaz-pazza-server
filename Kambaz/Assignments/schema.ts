import mongoose from "mongoose";
// one course has many assignments: separate collection with a course
// foreign key, the same shape as modules
const schema = new mongoose.Schema({
  _id: String,
  title: String,
  description: String,
  points: Number,
  // kept as "YYYY-MM-DD" strings like the imported JSON, which is what the
  // Assignment Editor's date inputs read and write
  due: String,
  available: String,
  until: String,
  course: String,
},
{ collection: "assignments" });
export default schema;
