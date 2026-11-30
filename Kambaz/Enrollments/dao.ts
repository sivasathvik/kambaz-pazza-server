import model from "./model";
export default function EnrollmentsDao() {
  // 6.4.3.2 which courses is a user enrolled in
  async function findCoursesForUser(userId) {
    const enrollments = await model.find({ user: userId }).populate("course");
    return enrollments.map((enrollment) => enrollment.course);
  }
  // People table: which users are enrolled in a course
  async function findUsersForCourse(courseId) {
    const enrollments = await model.find({ course: courseId }).populate("user");
    // a deleted user leaves its enrollment behind and populates to null;
    // skip those so the People table does not crash
    return enrollments
      .map((enrollment) => enrollment.user)
      .filter((user) => user);
  }
  // the client's enrollment cache (Session) loads every enrollment
  function findAllEnrollments() {
    return model.find();
  }
  // _id is userId-courseId so the pair is unique; an existing pair is
  // returned instead of inserting a duplicate
  async function enrollUserInCourse(userId, courseId) {
    const existing = await model.findOne({ user: userId, course: courseId });
    if (existing) return existing;
    return model.create({
      _id: `${userId}-${courseId}`,
      user: userId,
      course: courseId,
      enrollmentDate: new Date(),
      status: "ENROLLED",
    });
  }
  function unenrollUserFromCourse(userId, courseId) {
    return model.deleteOne({ user: userId, course: courseId });
  }
  // 6.4.3.3 remove every enrollment for a course
  function unenrollAllUsersFromCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }
  return {
    findCoursesForUser,
    findUsersForCourse,
    findAllEnrollments,
    enrollUserInCourse,
    unenrollUserFromCourse,
    unenrollAllUsersFromCourse,
  };
}
