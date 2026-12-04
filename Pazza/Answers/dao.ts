// ===== OWNER: P3 =====
// Answers DAO on MongoDB (Phase 4). Every function returns a Promise; routes await them.
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function AnswersDao(db) {
  // Oldest first, so answers read top to bottom in order.
  const findAnswersForPost = (postId) => model.find({ post: postId }).sort({ createdAt: 1 }).lean();

  // For Class at a Glance: answers on the given posts (the caller passes
  // only the posts the signed-in user can see).
  const findAnswersForPosts = (postIds) =>
    model.find({ post: { $in: postIds } }).sort({ createdAt: 1 }).lean();

  const findAnswerById = (answerId) => model.findById(answerId).lean();

  const createAnswer = async (answer) =>
    (await model.create({ ...answer, _id: uuidv4(), createdAt: new Date().toISOString() })).toObject();

  // Only the text can change; post, author, authorRole and createdAt stay.
  const updateAnswer = async (answerId, text) => {
    await model.updateOne({ _id: answerId }, { $set: { text } });
    return findAnswerById(answerId);
  };

  const deleteAnswer = (answerId) => model.deleteOne({ _id: answerId });

  return { findAnswersForPost, findAnswersForPosts, findAnswerById, createAnswer, updateAnswer, deleteAnswer };
}
