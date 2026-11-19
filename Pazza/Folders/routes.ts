// ===== OWNER: P1 =====
// Folder routes (plan Section 11 routes table).
//   GET    /api/courses/:cid/pazza/folders    findFoldersForCourse
//   POST   /api/courses/:cid/pazza/folders    createFolder     (instructors)
//   PUT    /api/pazza/folders/:folderId       updateFolder     (instructors)
//   DELETE /api/pazza/folders/:folderId       deleteFolders    (instructors, one call per id)
import FoldersDao from "./dao";
import requireInstructor from "../requireInstructor";

export default function FolderRoutes(app, db) {
  const dao = FoldersDao(db);

  const findFoldersForCourse = (req, res) => {
    res.json(dao.findFoldersForCourse(req.params.cid));
  };

  const createFolder = (req, res) => {
    if (!requireInstructor(req, res)) return;
    const { cid } = req.params;
    const name = (req.body?.name ?? "").trim();
    if (!name) return res.status(400).json({ message: "Folder name is required" });
    dao.findFoldersForCourse(cid); // make sure the defaults exist first
    if (dao.nameTaken(cid, name)) return res.status(400).json({ message: `A folder named "${name}" already exists` });
    res.json(dao.createFolder(cid, name));
  };

  const updateFolder = (req, res) => {
    if (!requireInstructor(req, res)) return;
    const folder = dao.findFolderById(req.params.folderId);
    if (!folder) return res.sendStatus(404);
    const name = (req.body?.name ?? "").trim();
    if (!name) return res.status(400).json({ message: "Folder name is required" });
    if (dao.nameTaken(folder.course, name, folder._id)) {
      return res.status(400).json({ message: `A folder named "${name}" already exists` });
    }
    res.json(dao.updateFolder(folder._id, name));
  };

  const deleteFolder = (req, res) => {
    if (!requireInstructor(req, res)) return;
    if (!dao.findFolderById(req.params.folderId)) return res.sendStatus(404);
    dao.deleteFolder(req.params.folderId);
    res.sendStatus(200);
  };

  app.get("/api/courses/:cid/pazza/folders", findFoldersForCourse);
  app.post("/api/courses/:cid/pazza/folders", createFolder);
  app.put("/api/pazza/folders/:folderId", updateFolder);
  app.delete("/api/pazza/folders/:folderId", deleteFolder);
}
