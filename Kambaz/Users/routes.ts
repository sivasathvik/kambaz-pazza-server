import UsersDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
export default function UserRoutes(app, db) {
  // users live in MongoDB now; enrollments are still the in-memory db
  const dao = UsersDao();
  const enrollmentsDao = EnrollmentsDao(db);
  // ---- auth callbacks ----
  const signup = async (req, res) => {
    const user = await dao.findUserByUsername(req.body.username);
    if (user) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    const currentUser = await dao.createUser(req.body);
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };
  const signin = async (req, res) => {
    const { username, password } = req.body;
    const currentUser = await dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };
  const signout = async (req, res) => {
    req.session.destroy();
    res.sendStatus(200);
  };
  const profile = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };
  const updateUser = async (req, res) => {
    const userId = req.params.userId;
    // password has select: false, so the Profile form can arrive without one;
    // never $set an empty password (that would lock the user out)
    const { _id, password, ...rest } = req.body;
    const userUpdates = password ? { ...rest, password } : rest;
    await dao.updateUser(userId, userUpdates);
    const updated = await dao.findUserById(userId);
    // keep the session in sync only when you edit yourself
    // (faculty editing someone else in People must not become that user)
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = updated;
    }
    res.json(updated);
  };

  // ---- 6.2.6.2-6.2.6.3 all users, or filtered by ?role= / ?name= ----
  const findAllUsers = async (req, res) => {
    const { role, name } = req.query;
    if (role) {
      const users = await dao.findUsersByRole(role);
      res.json(users);
      return;
    }
    if (name) {
      const users = await dao.findUsersByPartialName(name);
      res.json(users);
      return;
    }
    const users = await dao.findAllUsers();
    res.json(users);
  };
  // ---- 6.2.6.4 one user by primary key ----
  const findUserById = async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    res.json(user);
  };

  // ---- People table (5.4.9) ----
  const isFaculty = (req) => {
    const role = req.session["currentUser"]?.role;
    return role === "FACULTY" || role === "ADMIN";
  };
  const findUsersForCourse = async (req, res) => {
    const { courseId } = req.params;
    const userIds = db.enrollments
      .filter((e) => e.course === courseId)
      .map((e) => e.user);
    res.json(await dao.findUsersForCourse(userIds));
  };
  const createUserForCourse = async (req, res) => {
    if (!isFaculty(req)) {
      res.status(403).json({ message: "Only faculty can add people" });
      return;
    }
    // people added from the table get a placeholder login so the required
    // username/password fields are satisfied
    const { _id, ...person } = req.body;
    const newUser = await dao.createUser({
      ...person,
      username: person.username || `user_${Date.now()}`,
      password: person.password || "password",
    });
    enrollmentsDao.enrollUserInCourse(newUser._id, req.params.courseId);
    res.json(newUser);
  };
  const deleteUser = async (req, res) => {
    if (!isFaculty(req)) {
      res.status(403).json({ message: "Only faculty can delete people" });
      return;
    }
    const status = await dao.deleteUser(req.params.userId);
    res.json(status);
  };

  // ---- routes ----
  app.get("/api/users", findAllUsers);
  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  // after /profile, so "profile" is not read as a userId
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
  app.get("/api/courses/:courseId/users", findUsersForCourse);
  app.post("/api/courses/:courseId/users", createUserForCourse);
}
