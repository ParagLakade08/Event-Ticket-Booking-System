import jwt from "jsonwebtoken";
import { query } from "../config/db.js";

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token)
      return res
        .status(401)
        .json({ success: false, message: "Authentication required." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query(
      "SELECT id, name, email, role FROM users WHERE id = $1",
      [payload.sub],
    );
    if (!result.rowCount)
      return res
        .status(401)
        .json({ success: false, message: "Account no longer exists." });
    req.user = result.rows[0];
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token." });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res
      .status(403)
      .json({ success: false, message: "Administrator access required." });
  }
  next();
}
