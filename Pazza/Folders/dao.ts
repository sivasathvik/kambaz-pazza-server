// ===== OWNER: P1 =====
// Folders DAO on MongoDB (Phase 4). Every function returns a Promise; routes await them.
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export const DEFAULT_FOLDERS = [
  "hw1", "hw2", "hw3", "hw4", "hw5", "hw6",
  "project", "exam", "logistics", "other", "office_hours",
];

// Case-insensitive exact match, with regex characters escaped.
const sameName = (name: string) =>
  new RegExp(`^${String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");

export default function FoldersDao(db) {
  // The first time a course's folders are requested, give it the 11 default
  // folders, so courses created later in Kambaz also get them.
  const findFoldersForCourse = async (courseId) => {
    if ((await model.countDocuments({ course: courseId })) === 0) {
      await model.insertMany(
        DEFAULT_FOLDERS.map((name) => ({ _id: uuidv4(), course: courseId, name })),
      );
    }
    // Insertion order, so the defaults stay hw1 ... office_hours with new folders last.
    return model.find({ course: courseId }).sort({ $natural: 1 }).lean();
  };

  const findFolderById = (folderId) => model.findById(folderId).lean();

  const nameTaken = async (courseId, name, exceptId?) =>
    (await model.exists({
      course: courseId,
      name: sameName(name),
      ...(exceptId ? { _id: { $ne: exceptId } } : {}),
    })) !== null;

  const createFolder = async (courseId, name) =>
    (await model.create({ _id: uuidv4(), course: courseId, name })).toObject();

  const updateFolder = async (folderId, name) => {
    await model.updateOne({ _id: folderId }, { $set: { name } });
    return findFolderById(folderId);
  };

  // Removes the folder and strips its id from posts.
  // A post left with no folders goes into that course's "other" folder.
  const deleteFolder = async (folderId) => {
    const folder = await findFolderById(folderId);
    if (!folder) return;
    await model.deleteOne({ _id: folderId });
    let other = await model.findOne({ course: folder.course, name: "other" }).lean();
    const otherId = async () => {
      if (!other) other = await createFolder(folder.course, "other");
      return other._id;
    };

    // MongoDB posts collection (where posts live once P2's PostModel is in).
    const posts = mongoose.connection.collection("posts");
    await posts.updateMany({ folders: folderId }, { $pull: { folders: folderId } } as never);
    if ((await posts.countDocuments({ course: folder.course, folders: { $size: 0 } })) > 0) {
      await posts.updateMany(
        { course: folder.course, folders: { $size: 0 } },
        { $set: { folders: [await otherId()] } },
      );
    }

    // TEMP until P2's Phase 4: posts are still served from memory (db.posts),
    // so fix them there too. P2 deletes this block when the Posts DAO uses PostModel.
    if (Array.isArray(db.posts)) {
      const fallback = db.posts.some((p) => p.folders.length === 1 && p.folders[0] === folderId)
        ? await otherId()
        : null;
      db.posts = db.posts.map((p) => {
        if (!p.folders.includes(folderId)) return p;
        const remaining = p.folders.filter((id) => id !== folderId);
        return { ...p, folders: remaining.length ? remaining : [fallback] };
      });
    }
  };

  return { findFoldersForCourse, findFolderById, nameTaken, createFolder, updateFolder, deleteFolder };
}
