// import "dotenv/config";
// import app from "./app.js";
// import { pool } from "./config/db.js";

// const port = process.env.PORT || 5000;
// if (!process.env.JWT_SECRET)
//   throw new Error("JWT_SECRET is required in backend/.env");
// const server = app.listen(port, () =>
//   console.log(`API listening on http://localhost:${port}`),
// );

// async function shutdown() {
//   server.close(async () => {
//     await pool.end();
//     process.exit(0);
//   });
// }
// process.on("SIGINT", shutdown);
// process.on("SIGTERM", shutdown);

// export async function testConnection() {
//   try {
//     const result = await pool.query("SELECT NOW()");
//     console.log("PostgreSQL connected successfully!");
//     console.log("Database time:", result.rows[0].now);
//   } catch (error) {
//     console.error("PostgreSQL connection failed:", error.message);
//     process.exit(1);
//   }
// }

import "dotenv/config";
import app from "./app.js";
import { pool, testConnection } from "./config/db.js";

const port = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required in backend/.env");
}

async function startServer() {
  try {
    await testConnection();

    const server = app.listen(port, () => {
      console.log(`API listening on http://localhost:${port}`);
    });

    async function shutdown() {
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    }

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Server startup failed:", error);
    await pool.end();
    process.exit(1);
  }
}

startServer();
