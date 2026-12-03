import mongoose from "mongoose";
const courseSchema = new mongoose.Schema({
  _id: String,
  name: String,
  number: String,
  credits: Number,
  description: String,
  // the rest of the fields in courses.json; without them Mongoose would drop
  // them when a course is created or updated (the Dashboard card uses image)
  startDate: String,
  endDate: String,
  term: String,
  department: String,
  image: String,
},
{ collection: "courses" });
export default courseSchema;
