import mongoose from "mongoose";
import TodosDao from "./dao";
export default function TodoRoutes(app) {
  const dao = TodosDao();
  const isValidId = (id) => mongoose.isValidObjectId(id);
  // ---- callbacks ----
  // R: find all, or filter with ?completed=true
  const findTodos = async (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      res.json(await dao.findTodosByCompleted(completed === "true"));
      return;
    }
    res.json(await dao.findAllTodos());
  };
  // R: find one by primary key
  const findTodoById = async (req, res) => {
    const { todoId } = req.params;
    const todo = isValidId(todoId) ? await dao.findTodoById(todoId) : null;
    if (!todo) {
      res.status(404).json({ message: `Unable to find Todo with ID ${todoId}` });
      return;
    }
    res.json(todo);
  };
  // C
  const createTodo = async (req, res) => {
    try {
      res.json(await dao.createTodo(req.body));
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  };
  // U
  const updateTodo = async (req, res) => {
    const { todoId } = req.params;
    const { _id, ...updates } = req.body;
    const status = isValidId(todoId) ? await dao.updateTodo(todoId, updates) : null;
    if (!status || status.matchedCount === 0) {
      res.status(404).json({ message: `Unable to update Todo with ID ${todoId}` });
      return;
    }
    res.json(await dao.findTodoById(todoId));
  };
  // D
  const deleteTodo = async (req, res) => {
    const { todoId } = req.params;
    const status = isValidId(todoId) ? await dao.deleteTodo(todoId) : null;
    if (!status || status.deletedCount === 0) {
      res.status(404).json({ message: `Unable to delete Todo with ID ${todoId}` });
      return;
    }
    res.sendStatus(200);
  };
  // ---- routes ----
  app.get("/lab6/todos", findTodos);
  app.get("/lab6/todos/:todoId", findTodoById);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:todoId", updateTodo);
  app.delete("/lab6/todos/:todoId", deleteTodo);
}
