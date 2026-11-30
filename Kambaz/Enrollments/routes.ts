import EnrollmentsDao from "./dao";
export default function EnrollmentRoutes(app, db) {
  const dao = EnrollmentsDao();
  // the client's enrollment cache (Session) loads every enrollment;
  // enroll / unenroll live in Courses/routes.ts (6.4.3.4)
  const findAllEnrollments = async (req, res) => {
    res.json(await dao.findAllEnrollments());
  };
  app.get("/api/enrollments", findAllEnrollments);
}
