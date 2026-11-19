// Shared Pazza permission helpers (plan Section 11 step 6).
// Same rule as the frontend's permissions.ts: FACULTY, TA and ADMIN are instructors.
const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];

export const isInstructor = (user) => !!user && INSTRUCTOR_ROLES.includes(user.role);

// Returns the signed-in user, or sends 401 (nobody signed in) and returns null.
export const requireSignIn = (req, res) => {
  const currentUser = req.session["currentUser"];
  if (!currentUser) {
    res.status(401).json({ message: "Please sign in" });
    return null;
  }
  return currentUser;
};

// Returns the signed-in instructor, or sends 401 / 403 and returns null.
// Usage: const user = requireInstructor(req, res); if (!user) return;
export default function requireInstructor(req, res) {
  const currentUser = requireSignIn(req, res);
  if (!currentUser) return null;
  if (!isInstructor(currentUser)) {
    res.status(403).json({ message: "Only instructors can do this" });
    return null;
  }
  return currentUser;
}
