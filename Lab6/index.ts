import mongoose from "mongoose";
import TodoRoutes from "./Todos/routes";
// Mongoose readyState codes
const STATES = ["disconnected", "connected", "connecting", "disconnecting"];
export default function Lab6(app) {
  // Reports whether Express is connected to MongoDB. It returns only the
  // state and database name, never the connection string (it can hold a
  // password once it points at Atlas).
  const getConnectionStatus = (req, res) => {
    const { readyState, name } = mongoose.connection;
    res.json({
      connected: readyState === 1,
      state: STATES[readyState] ?? "unknown",
      database: name,
    });
  };
  app.get("/lab6/connection", getConnectionStatus);
  // /lab6/status: what the course checker reads (mongo true when Mongoose is
  // connected; a "not set" note when DATABASE_CONNECTION_STRING is missing)
  const getStatus = (req, res) => {
    const { readyState, name } = mongoose.connection;
    const configured = !!process.env.DATABASE_CONNECTION_STRING;
    res.json({
      mongo: readyState === 1,
      connected: readyState === 1,
      state: STATES[readyState] ?? "unknown",
      database: name,
      ...(configured ? {} : { note: "DATABASE_CONNECTION_STRING not set; using localhost" }),
    });
  };
  app.get("/lab6/status", getStatus);
  TodoRoutes(app);
}
