// Pazza seed data (copied from the frontend's pazza/data/*.json, plan Section 11 step 4).
// The JSON stores daysAgo + time so Today / Yesterday always have posts.
// We convert them here, once, so the server only ever sends real createdAt dates.
import folders from "./folders.json";
import posts from "./posts.json";
import answers from "./answers.json";
import followups from "./followups.json";

const toCreatedAt = (daysAgo: number, time: string) => {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const fromSeed = (items: any[]) =>
  items.map(({ daysAgo, time, ...rest }) => ({ ...rest, createdAt: toCreatedAt(daysAgo, time) }));

// Fresh copies, so the DAOs can replace these arrays without touching the imports.
export default {
  folders: folders.map((f) => ({ ...f })),
  posts: fromSeed(posts),
  answers: fromSeed(answers),
  followups: fromSeed(followups),
};
