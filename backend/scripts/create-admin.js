import "dotenv/config";
import { pool } from "../src/config/db.js";

const email = process.argv[2];
if (!email) {
  console.error("Usage: npm run make-admin -- user@example.com");
  process.exit(1);
}
try {
  const result = await pool.query(
    `UPDATE users SET role='admin' WHERE email=LOWER($1) RETURNING id,email,role`,
    [email],
  );
  if (!result.rowCount) {
    console.error("No account found. Register the account first.");
    process.exitCode = 1;
  } else {
    console.log("Updated account:", result.rows[0]);
  }
} finally {
  await pool.end();
}
