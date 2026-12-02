import app from "./app";
import { env } from "./config/env";
import { pool } from "./config/db";

const start = async () => {
  await pool.query("SELECT 1"); // fail fast if DB is unreachable
  console.log("Database connected");
  app.listen(env.PORT, () => console.log(`Server running on http://localhost:${env.PORT}`));
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
