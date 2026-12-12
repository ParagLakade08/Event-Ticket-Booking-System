import { Router } from "express";
import { pool, query } from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/me", async (req, res, next) => {
  try {
    const result = await query(
      `SELECT b.*, e.name AS event_name, e.venue, e.category, e.event_date
       FROM bookings b JOIN events e ON e.id=b.event_id
       WHERE b.user_id=$1 ORDER BY b.booking_date DESC`,
      [req.user.id],
    );
    res.json({ success: true, bookings: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/cancel", async (req, res, next) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query();
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }
    const booking = result.rows[0];
    if (booking.status !== "confirmed") {
      await client.query("ROLLBACK");
      return res
        .status(400)
        .json({ success: false, message: "Booking is already cancelled." });
    }
    if (new Date(booking.event_date) <= new Date()) {
    }

    res.json({
      success: true,
      message: "Booking cancelled and seats restored.",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
});

export default router;
