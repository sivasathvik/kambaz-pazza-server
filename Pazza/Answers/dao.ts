// ===== OWNER: P3 =====
// Answers DAO. DAO rule (plan Section 11): always write changes back onto db
// (db.answers = ...), never into a local copy of the array.
import { v4 as uuidv4 } from "uuid";

// Oldest first, so answers read top to bottom in order.
const byCreatedAt = (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

export default function AnswersDao(db) {
  const findAnswersForPost = (postId) =>
    db.answers.filter((a) => a.post === postId).sort(byCreatedAt);

  // For Class at a Glance: answers on the given posts (the caller passes
  // only the posts the signed-in user can see).
  const findAnswersForPosts = (postIds) =>
    db.answers.filter((a) => postIds.includes(a.post)).sort(byCreatedAt);

  const findAnswerById = (answerId) => db.answers.find((a) => a._id === answerId);

  const createAnswer = (answer) => {
    const newAnswer = { ...answer, _id: uuidv4(), createdAt: new Date().toISOString() };
    db.answers = [...db.answers, newAnswer];
    return newAnswer;
  };

  // Only the text can change; post, author, authorRole and createdAt stay.
  const updateAnswer = (answerId, text) => {
    db.answers = db.answers.map((a) => (a._id === answerId ? { ...a, text } : a));
    return findAnswerById(answerId);
  };

  const deleteAnswer = (answerId) => {
    db.answers = db.answers.filter((a) => a._id !== answerId);
  };

  return { findAnswersForPost, findAnswersForPosts, findAnswerById, createAnswer, updateAnswer, deleteAnswer };
}
