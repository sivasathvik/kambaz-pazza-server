// ===== OWNER: P2 =====
// Post routes (plan Section 11 routes table).
//   GET    /api/courses/:cid/pazza/posts     findPostsForCourse (filtered by the session user)
//   POST   /api/courses/:cid/pazza/posts     createPost
//   PUT    /api/pazza/posts/:postId          updatePost   (author or instructor)
//   DELETE /api/pazza/posts/:postId          deletePost   (author or instructor)
//   PUT    /api/pazza/posts/:postId/view     incrementViews
import PostsDao from "./dao";
import { isInstructor, requireSignIn } from "../requireInstructor";

export default function PostRoutes(app, db) {
  const dao = PostsDao(db);

  // Same rule as the frontend's canEdit: instructors, or the post's author.
  const canEdit = (user, post) =>
    isInstructor(user) || post.author === user._id;

  const findPostsForCourse = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return;
    res.json(await dao.findPostsForCourse(req.params.cid, currentUser));
  };

  const createPost = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return;

    const summary = (req.body?.summary ?? "").trim();
    if (!summary) {
      return res.status(400).json({ message: "A summary is required" });
    }
    const folders = req.body?.folders ?? [];
    if (!Array.isArray(folders) || folders.length === 0) {
      return res.status(400).json({ message: "At least one folder is required" });
    }

    const visibility = req.body?.visibility === "SELECTED" ? "SELECTED" : "ALL";
    const post = await dao.createPost({
      course: req.params.cid,
      type: req.body?.type === "NOTE" ? "NOTE" : "QUESTION",
      summary,
      details: req.body?.details ?? "",
      folders,
      // The session user is always the author, whatever the body claims.
      author: currentUser._id,
      visibility,
      visibleTo: visibility === "SELECTED" ? req.body?.visibleTo ?? [] : [],
    });
    res.json(post);
  };

  const updatePost = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post) return res.sendStatus(404);
    if (!canEdit(currentUser, post)) {
      return res.status(403).json({ message: "You cannot edit this post" });
    }
    res.json(await dao.updatePost(post._id, req.body));
  };

  const deletePost = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post) return res.sendStatus(404);
    if (!canEdit(currentUser, post)) {
      return res.status(403).json({ message: "You cannot delete this post" });
    }
    await dao.deletePost(post._id);
    res.sendStatus(200);
  };

  const incrementViews = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return;
    const post = await dao.findPostById(req.params.postId);
    if (!post) return res.sendStatus(404);
    // Only count a view the viewer is allowed to see.
    if (!dao.canSee(post, currentUser)) {
      return res.status(403).json({ message: "You cannot view this post" });
    }
    res.json(await dao.incrementViews(post._id, currentUser._id));
  };

  app.get("/api/courses/:cid/pazza/posts", findPostsForCourse);
  app.post("/api/courses/:cid/pazza/posts", createPost);
  app.put("/api/pazza/posts/:postId", updatePost);
  app.delete("/api/pazza/posts/:postId", deletePost);
  app.put("/api/pazza/posts/:postId/view", incrementViews);
}
