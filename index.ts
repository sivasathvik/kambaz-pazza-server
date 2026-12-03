import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import Lab6 from "./Lab6/index";
import db from "./Kambaz/Database";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes";
import pazzaDb from "./Pazza/Database";
import FolderRoutes from "./Pazza/Folders/routes";
import PazzaUserRoutes from "./Pazza/Users/routes";
import PostRoutes from "./Pazza/Posts/routes";
import AnswerRoutes from "./Pazza/Answers/routes";
import FollowupRoutes from "./Pazza/Followups/routes";
// Pazza uses its own database (plan Section 12), so project data never mixes with A6's "kambaz".
const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING ||
  "mongodb://127.0.0.1:27017/kambaz-pazza";
await mongoose.connect(CONNECTION_STRING);
const app = express();
app.use(cors({
  credentials: true,
  origin: process.env.CLIENT_URL || "http://localhost:3000",
}));
const sessionOptions: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
  };
}
app.use(session(sessionOptions));
app.use(express.json());
UserRoutes(app, db);
CourseRoutes(app, db);
ModuleRoutes(app, db);
AssignmentRoutes(app, db);
EnrollmentRoutes(app, db);
// ---- Pazza (plan Section 11 step 7) ----
// Add the Pazza arrays onto the SAME db object (not a copy), so Pazza always
// sees the users, courses and enrollments that the Kambaz DAOs update.
Object.assign(db, pazzaDb);
FolderRoutes(app, db);
PazzaUserRoutes(app, db);
PostRoutes(app, db);
AnswerRoutes(app, db);
FollowupRoutes(app, db);
Lab5(app);
Lab6(app);
Hello(app);
app.listen(process.env.PORT || 4000);
