// ===== OWNER: P1 =====
// Phase 4 (plan Section 12, steps 3 and 5): fill the kambaz-pazza database once.
// Runs on every server start, but only inserts into a collection that is EMPTY,
// so it never overwrites or duplicates real data. A fresh local database, a
// teammate's machine, or a new Atlas cluster all get the same starting data,
// with no manual Compass import.
//   Kambaz: users, courses, enrollments, modules, assignments (from Kambaz/Database/*.json)
//   Pazza:  folders, posts, answers, followups (Pazza/Database, createdAt already real dates)
import mongoose from "mongoose";
import kambazDb from "../../Kambaz/Database";
import pazzaDb from "./index";

const SEED: Record<string, unknown[]> = {
  users: kambazDb.users,
  courses: kambazDb.courses,
  enrollments: kambazDb.enrollments,
  modules: kambazDb.modules,
  assignments: kambazDb.assignments,
  folders: pazzaDb.folders,
  posts: pazzaDb.posts,
  answers: pazzaDb.answers,
  followups: pazzaDb.followups,
};

export default async function seedDatabase() {
  const db = mongoose.connection.db;
  if (!db) throw new Error("seedDatabase() must run after mongoose.connect()");
  const seeded: string[] = [];
  for (const [name, docs] of Object.entries(SEED)) {
    const collection = db.collection(name);
    if ((await collection.estimatedDocumentCount()) > 0) continue;
    if (docs.length === 0) continue;
    // Copies, so the in-memory seed arrays are never changed by the driver.
    await collection.insertMany(docs.map((d) => ({ ...(d as object) })) as never[]);
    seeded.push(`${name}=${docs.length}`);
  }
  console.log(
    `[pazza] database "${db.databaseName}": ` +
      (seeded.length ? `seeded ${seeded.join(" ")}` : "already has data, nothing seeded"),
  );
}
