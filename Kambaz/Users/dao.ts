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
    // strip any leftover _id (an empty string or a copied id would collide
    // with an existing document), then assign a fresh uuid
    const { _id, ...rest } = user;
    const newUser = { ...rest, _id: uuidv4() };
    return model.create(newUser);
  };
  return {
    createUser, findAllUsers, findUsersByRole, findUsersByPartialName, findUserById,
    findUserByUsername, findUserByCredentials, updateUser, deleteUser,
  };
}
