// ===== OWNER: P3 =====
// Follow-ups DAO on MongoDB (Phase 4). Every function returns a Promise; routes await them.
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function FollowupsDao(db) {
  // Oldest first, so discussions and replies read top to bottom in order.
  const findFollowupsForPost = (postId) => model.find({ post: postId }).sort({ createdAt: 1 }).lean();

  const findFollowupById = (followupId) => model.findById(followupId).lean();

  const createFollowup = async (followup) =>
    (await model.create({ ...followup, _id: uuidv4(), createdAt: new Date().toISOString() })).toObject();

  // Only text and resolved can change.
  const updateFollowup = async (followupId, changes) => {
    await model.updateOne({ _id: followupId }, { $set: changes });
    return findFollowupById(followupId);
  };

  // Deletes the follow-up and every reply below it, at any depth.
  const deleteFollowup = async (followupId) => {
    const toDelete = [followupId];
    let level = [followupId];
    while (level.length) {
      const children = await model.find({ parent: { $in: level } }, { _id: 1 }).lean();
      level = children.map((c) => c._id as string).filter((id) => !toDelete.includes(id));
      toDelete.push(...level);
    }
    await model.deleteMany({ _id: { $in: toDelete } });
  };

  return { findFollowupsForPost, findFollowupById, createFollowup, updateFollowup, deleteFollowup };
}
