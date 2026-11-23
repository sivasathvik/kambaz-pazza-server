// ===== OWNER: P3 =====
// Follow-ups DAO. A discussion has parent: null; a reply's parent is the id of
// the discussion or reply it answers. DAO rule: always write back onto db.followups.
import { v4 as uuidv4 } from "uuid";

const byCreatedAt = (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

export default function FollowupsDao(db) {
  const findFollowupsForPost = (postId) =>
    db.followups.filter((f) => f.post === postId).sort(byCreatedAt);

  const findFollowupById = (followupId) => db.followups.find((f) => f._id === followupId);

  const createFollowup = (followup) => {
    const newFollowup = { ...followup, _id: uuidv4(), createdAt: new Date().toISOString() };
    db.followups = [...db.followups, newFollowup];
    return newFollowup;
  };

  // Only text and resolved can change.
  const updateFollowup = (followupId, changes) => {
    db.followups = db.followups.map((f) => (f._id === followupId ? { ...f, ...changes } : f));
    return findFollowupById(followupId);
  };

  // Deletes the follow-up and every reply below it, at any depth.
  const deleteFollowup = (followupId) => {
    const toDelete = new Set([followupId]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const f of db.followups) {
        if (f.parent && toDelete.has(f.parent) && !toDelete.has(f._id)) {
          toDelete.add(f._id);
          grew = true;
        }
      }
    }
    db.followups = db.followups.filter((f) => !toDelete.has(f._id));
  };

  return { findFollowupsForPost, findFollowupById, createFollowup, updateFollowup, deleteFollowup };
}
