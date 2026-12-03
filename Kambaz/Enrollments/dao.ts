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
  async function enrollUserInCourse(userId, courseId) {
    // the imported enrollments use ids like "1", so the userId-courseId id
    // alone cannot stop a second copy of the same pair; reuse an existing one
    const existing = await model.findOne({ user: userId, course: courseId });
    if (existing) return existing;
    return model.create({
      user: userId,
      course: courseId,
      _id: `${userId}-${courseId}`,
    });
  }
  function unenrollUserFromCourse(user, course) {
    return model.deleteOne({ user, course });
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
