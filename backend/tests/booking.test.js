import { jest } from '@jest/globals';
import request from 'supertest';

const query = jest.fn();
const connect = jest.fn();

jest.unstable_mockModule('../src/config/db.js', () => ({
  query,
  pool: { connect },
}));

jest.unstable_mockModule('../src/middleware/auth.js', () => ({
  authenticate(req, res, next) {
    req.user = { id: 'user-id', name: 'Test User', email: 'user@example.com', role: 'user' };
    next();
  },
  requireAdmin(req, res, next) {
    next();
  },
}));

const { default: app } = await import('../src/app.js');

describe('booking and cancellation rules', () => {
  let client;

  beforeEach(() => {
    client = {
      query: jest.fn(),
      release: jest.fn(),
    };
    connect.mockResolvedValue(client);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('stores a successful booking with the event price at booking time', async () => {
    const futureDate = new Date(Date.now() + 86_400_000).toISOString();
    const booking = {
      id: 'booking-id',
      user_id: 'user-id',
      event_id: 'event-id',
      tickets: 2,
      total_price: '600.00',
      booking_date: new Date().toISOString(),
      status: 'confirmed',
    };
    client.query
      .mockResolvedValueOnce({ rowCount: 0 })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{
          id: 'event-id',
          event_date: futureDate,
          ticket_price: '300.00',
          available_seats: 5,
        }],
      })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1, rows: [booking] })
      .mockResolvedValueOnce({ rowCount: 0 });

    const response = await request(app)
      .post('/api/events/event-id/book')
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking).toEqual(booking);
    expect(client.query).toHaveBeenCalledWith(
      'INSERT INTO bookings(user_id,event_id,tickets,total_price) VALUES($1,$2,$3,$4) RETURNING *',
      ['user-id', 'event-id', 2, '600.00']
    );
  });

  it('allows only the booking owner to cancel', async () => {
    client.query
      .mockResolvedValueOnce({ rowCount: 0 })
      .mockResolvedValueOnce({ rowCount: 0 });

    const response = await request(app).post('/api/bookings/booking-id/cancel');

    expect(response.status).toBe(404);
    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining('WHERE b.id=$1 AND b.user_id=$2'),
      ['booking-id', 'user-id']
    );
  });

  it('cancels a confirmed booking before the event starts and restores seats', async () => {
    client.query
      .mockResolvedValueOnce({ rowCount: 0 })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{
          id: 'booking-id',
          user_id: 'user-id',
          event_id: 'event-id',
          tickets: 2,
          status: 'confirmed',
          event_date: new Date(Date.now() + 86_400_000).toISOString(),
        }],
      })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 0 });

    const response = await request(app).post('/api/bookings/booking-id/cancel');

    expect(response.status).toBe(200);
    expect(client.query).toHaveBeenCalledWith(
      'UPDATE bookings SET status=$1 WHERE id=$2',
      ['cancelled', 'booking-id']
    );
    expect(client.query).toHaveBeenCalledWith(
      'UPDATE events SET available_seats=available_seats+$1 WHERE id=$2',
      [2, 'event-id']
    );
  });

  it('rejects cancellation of an already cancelled booking', async () => {
    client.query
      .mockResolvedValueOnce({ rowCount: 0 })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{
          id: 'booking-id',
          event_id: 'event-id',
          tickets: 2,
          status: 'cancelled',
          event_date: new Date(Date.now() + 86_400_000).toISOString(),
        }],
      })
      .mockResolvedValueOnce({ rowCount: 0 });

    const response = await request(app).post('/api/bookings/booking-id/cancel');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Booking is already cancelled.');
  });

  it('rejects cancellation after the event starts', async () => {
    client.query
      .mockResolvedValueOnce({ rowCount: 0 })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{
          id: 'booking-id',
          event_id: 'event-id',
          tickets: 2,
          status: 'confirmed',
          event_date: new Date(Date.now() - 86_400_000).toISOString(),
        }],
      })
      .mockResolvedValueOnce({ rowCount: 0 });

    const response = await request(app).post('/api/bookings/booking-id/cancel');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Bookings cannot be cancelled after the event starts.');
  });
});
