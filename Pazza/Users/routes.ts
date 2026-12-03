// ===== OWNER: P1 =====
// Small read-only routes Pazza needs for the nav bar and author names
// (plan Section 11 step 5). Phase 4: they read A6's MongoDB models, so
// signups, enrollments and course edits made in Kambaz show up here.
//   GET /api/pazza/courses/:cid          findCourse
//   GET /api/pazza/users/:userId         findUserById
//   GET /api/courses/:cid/pazza/users    findUsersForCourse
// A6's user schema has password with select: false, so it is never returned.
import CourseModel from "../../Kambaz/Courses/model";
import UserModel from "../../Kambaz/Users/model";
import EnrollmentsDao from "../../Kambaz/Enrollments/dao";

export default function PazzaUserRoutes(app, db) {
  const enrollmentsDao = EnrollmentsDao();

  const findCourse = async (req, res) => {
    const course = await CourseModel.findById(req.params.cid).lean();
    if (!course) return res.sendStatus(404);
    res.json(course);
  };

  const findUserById = async (req, res) => {
    const user = await UserModel.findById(req.params.userId).lean();
    if (!user) return res.sendStatus(404);
    res.json(user);
  };

  const findUsersForCourse = async (req, res) => {
    res.json(await enrollmentsDao.findUsersForCourse(req.params.cid));
  };

  app.get("/api/pazza/courses/:cid", findCourse);
  app.get("/api/pazza/users/:userId", findUserById);
  app.get("/api/courses/:cid/pazza/users", findUsersForCourse);
}
