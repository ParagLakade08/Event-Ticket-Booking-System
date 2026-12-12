import "dotenv/config";
import { pool } from "../src/config/db.js";

const email = process.argv[2];
if (!email) {
  console.error("Usage: npm run make-admin -- user@example.com");
}
try {
  const result = await pool.query(
    `UPDATE users SET role='admin' WHERE email=LOWER($1) RETURNING id,email,role`,
    [email],
  );
} finally {
  await pool.end();
}
