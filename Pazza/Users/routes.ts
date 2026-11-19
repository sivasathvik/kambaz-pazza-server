// ===== OWNER: P1 =====
// Small read-only routes Pazza needs for the nav bar and author names
// (plan Section 11 step 5). They read the shared Kambaz arrays on db,
// so signups, enrollments and course edits made in Kambaz show up here.
//   GET /api/pazza/courses/:cid          findCourse
//   GET /api/pazza/users/:userId         findUserById
//   GET /api/courses/:cid/pazza/users    findUsersForCourse
const publicUser = (user) => {
  if (!user) return user;
  const { password, ...rest } = user;
  return rest;
};

export default function PazzaUserRoutes(app, db) {
  const findCourse = (req, res) => {
    const course = db.courses.find((c) => c._id === req.params.cid);
    if (!course) return res.sendStatus(404);
    res.json(course);
  };

  const findUserById = (req, res) => {
    const user = db.users.find((u) => u._id === req.params.userId);
    if (!user) return res.sendStatus(404);
    res.json(publicUser(user));
  };

  const findUsersForCourse = (req, res) => {
    const { cid } = req.params;
    const ids = db.enrollments.filter((e) => e.course === cid).map((e) => e.user);
    res.json(db.users.filter((u) => ids.includes(u._id)).map(publicUser));
  };

  app.get("/api/pazza/courses/:cid", findCourse);
  app.get("/api/pazza/users/:userId", findUserById);
  app.get("/api/courses/:cid/pazza/users", findUsersForCourse);
}
