// ===== OWNER: P3 =====
// Answer routes (plan Section 11 routes table).
//   GET    /api/pazza/posts/:postId/answers    findAnswersForPost
//   POST   /api/pazza/posts/:postId/answers    createAnswer        (questions only)
//   GET    /api/courses/:cid/pazza/answers     findAnswersForCourse (Class at a Glance)
//   PUT    /api/pazza/answers/:answerId        updateAnswer
//   DELETE /api/pazza/answers/:answerId        deleteAnswer
// Permissions (same as the UI):
//   student answers:    instructors and the answer's author can edit/delete
//   instructor answers: only instructors can edit/delete
import AnswersDao from "./dao";
import PostsDao from "../Posts/dao";
import { isInstructor, requireSignIn } from "../requireInstructor";

// Quill can send "<p><br></p>" for an empty editor, so check the text without tags.
const isEmptyHtml = (html) =>
  !html || String(html).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim().length === 0;

export default function AnswerRoutes(app, db) {
  const dao = AnswersDao(db);
  const postsDao = PostsDao(db);

  const canModify = (user, answer) =>
    isInstructor(user) || (answer.authorRole === "STUDENT" && answer.author === user._id);

  // Signed-in user + a post they're allowed to see, or the error is already sent.
  const visiblePost = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return null;
    const post = await postsDao.findPostById(req.params.postId);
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

  const findAnswersForPost = async (req, res) => {
    const found = await visiblePost(req, res);
    if (!found) return;
    res.json(await dao.findAnswersForPost(found.post._id));
  };

  const createAnswer = async (req, res) => {
    const found = await visiblePost(req, res);
    if (!found) return;
    const { currentUser, post } = found;
    if (post.type !== "QUESTION") {
      return res.status(400).json({ message: "Only questions can be answered" });
    }
    const text = req.body?.text;
    if (isEmptyHtml(text)) return res.status(400).json({ message: "The answer can't be empty" });
    res.json(
      await dao.createAnswer({
        post: post._id,
        // The session user is always the author, and their role decides the section.
        author: currentUser._id,
        authorRole: isInstructor(currentUser) ? "INSTRUCTOR" : "STUDENT",
        text,
      }),
    );
  };

  const findAnswersForCourse = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return;
    const postIds = (await postsDao.findPostsForCourse(req.params.cid, currentUser)).map((p) => p._id);
    res.json(await dao.findAnswersForPosts(postIds));
  };

  // Signed-in user + an answer they may change, or the error is already sent.
  const modifiableAnswer = async (req, res) => {
    const currentUser = requireSignIn(req, res);
    if (!currentUser) return null;
    const answer = await dao.findAnswerById(req.params.answerId);
    if (!answer) {
      res.sendStatus(404);
      return null;
    }
    if (!canModify(currentUser, answer)) {
      res.status(403).json({ message: "You cannot change this answer" });
      return null;
    }
    return answer;
  };

  const updateAnswer = async (req, res) => {
    const answer = await modifiableAnswer(req, res);
    if (!answer) return;
    const text = req.body?.text;
    if (isEmptyHtml(text)) return res.status(400).json({ message: "The answer can't be empty" });
    res.json(await dao.updateAnswer(answer._id, text));
  };

  const deleteAnswer = async (req, res) => {
    const answer = await modifiableAnswer(req, res);
    if (!answer) return;
    await dao.deleteAnswer(answer._id);
    res.sendStatus(200);
  };

  app.get("/api/pazza/posts/:postId/answers", findAnswersForPost);
  app.post("/api/pazza/posts/:postId/answers", createAnswer);
  app.get("/api/courses/:cid/pazza/answers", findAnswersForCourse);
  app.put("/api/pazza/answers/:answerId", updateAnswer);
  app.delete("/api/pazza/answers/:answerId", deleteAnswer);
}
