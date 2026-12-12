import { Router } from 'express';
import { z } from 'zod';
import { pool, query } from '../config/db.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
const eventSchema = z.object({
  event_code: z.string().trim().min(2).max(50),
  name: z.string().trim().min(2).max(160),
  venue: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(80),
  event_date: z.string().datetime({ offset: true }),
  ticket_price: z.number().nonnegative(),
  total_seats: z.number().int().nonnegative(),
});

router.get('/', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT * FROM events WHERE event_date > NOW() ORDER BY event_date ASC`
    );
    res.json({ success: true, events: result.rows });
  } catch (error) { next(error); }
});

router.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const result = await query(
      `SELECT * FROM events
       WHERE event_date > NOW()
       AND ($1 = '' OR name ILIKE '%' || $1 || '%' OR venue ILIKE '%' || $1 || '%' OR category ILIKE '%' || $1 || '%')
       ORDER BY event_date ASC`,
      [q]
    );
    res.json({ success: true, events: result.rows });
  } catch (error) { next(error); }
});

router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = eventSchema.parse(req.body);
    const result = await query(
      `INSERT INTO events(event_code,name,venue,category,event_date,ticket_price,total_seats,available_seats)
       VALUES($1,$2,$3,$4,$5,$6,$7,$7) RETURNING *`,
      [data.event_code, data.name, data.venue, data.category, data.event_date, data.ticket_price, data.total_seats]
    );
    res.status(201).json({ success: true, event: result.rows[0] });
  } catch (error) { next(error); }
});

router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = eventSchema.parse(req.body);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const current = await client.query('SELECT * FROM events WHERE id=$1 FOR UPDATE', [req.params.id]);
      if (!current.rowCount) {
        await client.query('ROLLBACK');
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      const booked = Number(current.rows[0].total_seats) - Number(current.rows[0].available_seats);
      if (data.total_seats < booked) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Total seats cannot be lower than seats already booked.' });
      }
      const updated = await client.query(
        `UPDATE events SET event_code=$1,name=$2,venue=$3,category=$4,event_date=$5,ticket_price=$6,
         total_seats=$7,available_seats=$8,updated_at=NOW() WHERE id=$9 RETURNING *`,
        [data.event_code,data.name,data.venue,data.category,data.event_date,data.ticket_price,data.total_seats,data.total_seats-booked,req.params.id]
      );
      await client.query('COMMIT');
      res.json({ success: true, event: updated.rows[0] });
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  } catch (error) { next(error); }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const result = await query('DELETE FROM events WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true, message: 'Event deleted.' });
  } catch (error) { next(error); }
});

router.post('/:id/add-seats', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { seats } = z.object({ seats: z.number().int().positive() }).parse(req.body);
    const result = await query(
      `UPDATE events SET total_seats=total_seats+$1, available_seats=available_seats+$1,
       updated_at=NOW() WHERE id=$2 RETURNING *`,
      [seats, req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true, event: result.rows[0] });
  } catch (error) { next(error); }
});

router.post('/:id/book', authenticate, async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { tickets } = z.object({ tickets: z.number().int().min(1) }).parse(req.body);
    await client.query('BEGIN');
    const found = await client.query('SELECT * FROM events WHERE id=$1 FOR UPDATE', [req.params.id]);
    if (!found.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    const event = found.rows[0];
    if (new Date(event.event_date) <= new Date()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Past events cannot be booked.' });
    }
    if (tickets > event.available_seats) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Not enough seats available.' });
    }
    const total = (Number(event.ticket_price) * tickets).toFixed(2);
    await client.query('UPDATE events SET available_seats=available_seats-$1 WHERE id=$2', [tickets, event.id]);
    const booking = await client.query(
      `INSERT INTO bookings(user_id,event_id,tickets,total_price) VALUES($1,$2,$3,$4) RETURNING *`,
      [req.user.id, event.id, tickets, total]
    );
    await client.query('COMMIT');
    res.status(201).json({ success: true, booking: booking.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally { client.release(); }
});

export default router;
