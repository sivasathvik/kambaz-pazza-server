import model from "./model";
import { v4 as uuidv4 } from "uuid";
export default function UsersDao() {
  const findAllUsers = () => model.find();
  const findUsersByRole = (role) => model.find({ role });
  const findUsersByPartialName = (partialName) => {
    // escape regex characters so typing "(" or "+" in the search box
    // searches for that character instead of throwing an invalid-regex error
    const escaped = String(partialName).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    return model.find({
      $or: [
        { firstName: { $regex: regex } },
        { lastName: { $regex: regex } },
      ],
    });
  };
  const findUserById = (userId) => model.findById(userId);
  const findUserByUsername = (username) =>
    model.findOne({ username: username });
  const findUserByCredentials = (username, password) =>
    model.findOne({ username, password });
  const updateUser = (userId, user) =>
    model.updateOne({ _id: userId }, { $set: user });
  const deleteUser = (userId) => model.findByIdAndDelete(userId);
  const createUser = (user) => {
    const newUser = { ...user, _id: uuidv4() };
    return model.create(newUser);
  };
  // People table (5.4.9): users whose ids appear in the course's enrollments.
  // Enrollments are still the in-memory array until they move to MongoDB.
  const findUsersForCourse = (userIds) => model.find({ _id: { $in: userIds } });
  return {
    createUser, findAllUsers, findUsersByRole, findUsersByPartialName, findUserById,
    findUserByUsername, findUserByCredentials, updateUser, deleteUser,
    findUsersForCourse,
  };
}
