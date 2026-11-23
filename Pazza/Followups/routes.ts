// ===== OWNER: P3 =====
// Follow-up routes (plan Section 11 routes table).
//   GET    /api/pazza/posts/:postId/followups    findFollowupsForPost
//   POST   /api/pazza/posts/:postId/followups    createFollowup (parent: null or a follow-up id)
//   PUT    /api/pazza/followups/:followupId      updateFollowup (text, resolved toggle)
//   DELETE /api/pazza/followups/:followupId      deleteFollowup (also deletes its replies)
// Permissions (same as the UI): instructors and the author can edit, delete and toggle resolved.
import FollowupsDao from "./dao";
import PostsDao from "../Posts/dao";
import { isInstructor, requireSignIn } from "../requireInstructor";

export default function FollowupRoutes(app, db) {
  const dao = FollowupsDao(db);
  const postsDao = PostsDao(db);

  const canModify = (user, followup) => isInstructor(user) || followup.author === user._id;

  const visiblePost = (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return null;
    const post = postsDao.findPostById(req.params.postId);
    if (!post) {
      res.sendStatus(404);
      return null;
    }
    if (!postsDao.canSee(post, currentUser)) {
      res.status(403).json({ message: "You cannot view this post" });
      return null;
    }
    return { currentUser, post };
  };

  const findFollowupsForPost = (req, res) => {
    const found = visiblePost(req, res);
    if (!found) return;
    res.json(dao.findFollowupsForPost(found.post._id));
  };

  const createFollowup = (req, res) => {
    const found = visiblePost(req, res);
    if (!found) return;
    const { currentUser, post } = found;
    const text = (req.body?.text ?? "").trim();
    if (!text) return res.status(400).json({ message: "Text is required" });
    const parent = req.body?.parent ?? null;
    if (parent) {
      const parentFollowup = dao.findFollowupById(parent);
      if (!parentFollowup || parentFollowup.post !== post._id) {
        return res.status(400).json({ message: "The reply's parent is not on this post" });
      }
    }
    res.json(
      dao.createFollowup({
        post: post._id,
        parent,
        author: currentUser._id, // the session user, whatever the body claims
        text,
        resolved: false,
      }),
    );
  };

  const modifiableFollowup = (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return null;
    const followup = dao.findFollowupById(req.params.followupId);
    if (!followup) {
      res.sendStatus(404);
      return null;
    }
    if (!canModify(currentUser, followup)) {
      res.status(403).json({ message: "You cannot change this follow-up" });
      return null;
    }
    return followup;
  };

  const updateFollowup = (req, res) => {
    const followup = modifiableFollowup(req, res);
    if (!followup) return;
    const changes: { text?: string; resolved?: boolean } = {};
    if (req.body?.text !== undefined) {
      const text = String(req.body.text).trim();
      if (!text) return res.status(400).json({ message: "Text can't be empty" });
      changes.text = text;
    }
    if (req.body?.resolved !== undefined) changes.resolved = !!req.body.resolved;
    res.json(dao.updateFollowup(followup._id, changes));
  };

  const deleteFollowup = (req, res) => {
    const followup = modifiableFollowup(req, res);
    if (!followup) return;
    dao.deleteFollowup(followup._id);
    res.sendStatus(200);
  };

  app.get("/api/pazza/posts/:postId/followups", findFollowupsForPost);
  app.post("/api/pazza/posts/:postId/followups", createFollowup);
  app.put("/api/pazza/followups/:followupId", updateFollowup);
  app.delete("/api/pazza/followups/:followupId", deleteFollowup);
}
