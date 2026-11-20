// ===== OWNER: P2 =====
// Posts DAO. DAO rule (plan Section 11): always write changes back onto db
// (db.posts = ...), never into a local copy of the array.
import { v4 as uuidv4 } from "uuid";
import { isInstructor } from "../requireInstructor";

export default function PostsDao(db) {
  // A post is visible when it is open to the class, the viewer wrote it,
  // the viewer was named individually, or instructors were named and the
  // viewer is one.
  const canSee = (post, user) =>
    post.visibility === "ALL" ||
    post.author === user._id ||
    post.visibleTo.includes(user._id) ||
    (post.visibleTo.includes("INSTRUCTORS") && isInstructor(user));

  const findPostsForCourse = (courseId, user) =>
    db.posts.filter((p) => p.course === courseId && canSee(p, user));

  const findPostById = (postId) => db.posts.find((p) => p._id === postId);

  const createPost = (post) => {
    const newPost = {
      ...post,
      _id: uuidv4(),
      views: 0,
      viewedBy: [],
      createdAt: new Date().toISOString(),
    };
    db.posts = [newPost, ...db.posts];
    return newPost;
  };

  // _id and createdAt are never changed by an edit.
  const updatePost = (postId, changes) => {
    db.posts = db.posts.map((p) =>
      p._id === postId
        ? { ...p, ...changes, _id: p._id, createdAt: p.createdAt }
        : p,
    );
    return findPostById(postId);
  };

  // Deleting a post also removes its answers and follow-ups.
  const deletePost = (postId) => {
    db.posts = db.posts.filter((p) => p._id !== postId);
    db.answers = db.answers.filter((a) => a.post !== postId);
    db.followups = db.followups.filter((f) => f.post !== postId);
  };

  // views + 1, and the viewer joins viewedBy, which drives the unread count.
  const incrementViews = (postId, userId) => {
    db.posts = db.posts.map((p) =>
      p._id === postId
        ? {
            ...p,
            views: p.views + 1,
            viewedBy: p.viewedBy.includes(userId)
              ? p.viewedBy
              : [...p.viewedBy, userId],
          }
        : p,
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
