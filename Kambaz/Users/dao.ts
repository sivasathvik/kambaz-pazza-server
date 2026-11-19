import { v4 as uuidv4 } from "uuid";
// Pazza change: write changes back onto db.users (not a local copy), so other
// DAOs and the Pazza routes see signups, profile edits and deletes (plan Section 11, DAO rule).
export default function UsersDao(db) {
  const createUser = (user) => {
    const newUser = { ...user, _id: uuidv4() };
    db.users = [...db.users, newUser];
    return newUser;
  };
  const findAllUsers = () => db.users;
  const findUserByUsername = (username) =>
    db.users.find((user) => user.username === username);
  const findUserByCredentials = (username, password) =>
    db.users.find((user) => user.username === username && user.password === password);
  const findUserById = (userId) =>
    db.users.find((user) => user._id === userId);
  const updateUser = (userId, user) =>
    (db.users = db.users.map((u) => (u._id === userId ? user : u)));
  const deleteUser = (userId) =>
    (db.users = db.users.filter((u) => u._id !== userId));
  // People table: users with an enrollment in the course
  const findUsersForCourse = (courseId) =>
    db.users.filter((user) =>
      db.enrollments.some((e) => e.user === user._id && e.course === courseId),
    );
  return {
    createUser,
    findAllUsers,
    findUserByUsername,
    findUserByCredentials,
    findUserById,
    updateUser,
    deleteUser,
    findUsersForCourse,
  };
}
