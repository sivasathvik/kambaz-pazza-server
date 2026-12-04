// ===== OWNER: P2 =====
// Posts DAO on MongoDB (Phase 4). Every function returns a Promise; routes await them.
import { v4 as uuidv4 } from "uuid";
import mongoose from "mongoose";
import model from "./model";
import { isInstructor } from "../requireInstructor";

export default function PostsDao(db) {
  // A post is visible when it is open to the class, the viewer wrote it,
  // the viewer was named individually, or instructors were named and the
  // viewer is one. Unchanged from Phase 3, now applied as a Mongo query.
  const canSee = (post, user) =>
    post.visibility === "ALL" ||
    post.author === user._id ||
    post.visibleTo.includes(user._id) ||
    (post.visibleTo.includes("INSTRUCTORS") && isInstructor(user));

  const findPostsForCourse = async (courseId, user) => {
    const visible: Record<string, unknown>[] = [
      { visibility: "ALL" },
      { author: user._id },
      { visibleTo: user._id },
    ];
    if (isInstructor(user)) visible.push({ visibleTo: "INSTRUCTORS" });
    return model
      .find({ course: courseId, $or: visible })
      .sort({ createdAt: -1 })
      .lean();
  };

  const findPostById = (postId) => model.findById(postId).lean();

  const createPost = async (post) =>
    (
      await model.create({
        ...post,
        _id: uuidv4(),
        views: 0,
        viewedBy: [],
        createdAt: new Date().toISOString(),
      })
    ).toObject();

  // _id and createdAt are never changed by an edit.
  const updatePost = async (postId, changes) => {
    const { _id, createdAt, ...rest } = changes ?? {};
    await model.updateOne({ _id: postId }, { $set: rest });
    return findPostById(postId);
  };

  // Deleting a post also removes its answers and follow-ups. Reached through the
  // connection rather than P3's models, which do not exist until their Phase 4;
  // the collections are the same either way, so this keeps working afterwards.
  const deletePost = async (postId) => {
    await model.deleteOne({ _id: postId });
    await mongoose.connection.collection("answers").deleteMany({ post: postId });
    await mongoose.connection.collection("followups").deleteMany({ post: postId });
    if (Array.isArray(db.answers)) db.answers = db.answers.filter((a) => a.post !== postId);
    if (Array.isArray(db.followups)) db.followups = db.followups.filter((f) => f.post !== postId);
  };

  // views + 1, and the viewer joins viewedBy, which drives the unread count.
  const incrementViews = async (postId, userId) => {
    await model.updateOne(
      { _id: postId },
      { $inc: { views: 1 }, $addToSet: { viewedBy: userId } },
    );
    return findPostById(postId);
  };

  return {
    canSee,
    findPostsForCourse,
    findPostById,
    createPost,
    updatePost,
    deletePost,
    incrementViews,
  };
}
