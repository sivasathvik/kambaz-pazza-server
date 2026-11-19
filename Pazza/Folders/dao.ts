// ===== OWNER: P1 =====
// Folders DAO. DAO rule (plan Section 11): always write changes back onto db
// (db.folders = ..., db.posts = ...), never into a local copy of the array.
import { v4 as uuidv4 } from "uuid";

export const DEFAULT_FOLDERS = [
  "hw1", "hw2", "hw3", "hw4", "hw5", "hw6",
  "project", "exam", "logistics", "other", "office_hours",
];

export default function FoldersDao(db) {
  // The first time a course's folders are requested, give it the 11 default folders,
  // so courses created later in Kambaz also get them.
  const findFoldersForCourse = (courseId) => {
    if (!db.folders.some((f) => f.course === courseId)) {
      db.folders = [
        ...db.folders,
        ...DEFAULT_FOLDERS.map((name) => ({ _id: uuidv4(), course: courseId, name })),
      ];
    }
    return db.folders.filter((f) => f.course === courseId);
  };

  const findFolderById = (folderId) => db.folders.find((f) => f._id === folderId);

  // Empty names and duplicates (case-insensitive, same course) are not allowed.
  const nameTaken = (courseId, name, exceptId?) =>
    db.folders.some(
      (f) => f.course === courseId && f._id !== exceptId && f.name.toLowerCase() === name.toLowerCase(),
    );

  const createFolder = (courseId, name) => {
    const folder = { _id: uuidv4(), course: courseId, name };
    db.folders = [...db.folders, folder];
    return folder;
  };

  const updateFolder = (folderId, name) => {
    db.folders = db.folders.map((f) => (f._id === folderId ? { ...f, name } : f));
    return findFolderById(folderId);
  };

  // Removes the folder and strips its id from posts.
  // A post left with no folders goes into that course's "other" folder.
  const deleteFolder = (folderId) => {
    const folder = findFolderById(folderId);
    if (!folder) return;
    db.folders = db.folders.filter((f) => f._id !== folderId);
    db.posts = db.posts.map((p) => {
      if (!p.folders.includes(folderId)) return p;
      let remaining = p.folders.filter((id) => id !== folderId);
      if (remaining.length === 0) {
        let other = db.folders.find((f) => f.course === p.course && f.name === "other");
        if (!other) other = createFolder(p.course, "other");
        remaining = [other._id];
      }
      return { ...p, folders: remaining };
    });
  };

  return { findFoldersForCourse, findFolderById, nameTaken, createFolder, updateFolder, deleteFolder };
}
