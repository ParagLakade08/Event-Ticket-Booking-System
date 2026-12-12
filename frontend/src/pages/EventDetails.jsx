import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/events")
      .then(({ data }) =>
        setEvent(data.events.find((e) => e.id === id) || null),
      )
      .catch(() => setError("Unable to load event."));
  }, [id]);
  async function book(e) {
    e.preventDefault();
    if (!user) return navigate("/login");
    try {
      const { data } = await api.post(`/events/${id}/book`, {
        tickets: Number(tickets),
      });
      setMessage(`Booking confirmed. Booking ID: ${data.booking.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed.");
    }
  }
  if (!event)
    return (
      <main className="max-w-4xl mx-auto p-8">
        {error || "Loading event or event not found..."}
      </main>
    );
  const total = Number(event.ticket_price) * Number(tickets);
  return (
    <main className="max-w-4xl mx-auto px-5 py-10">
      <button
        onClick={() => navigate(-1)}
        className="text-sm font-semibold text-indigo-700"
      >
        ← Back to events
      </button>
      <section className="mt-5 rounded-3xl bg-white p-8 shadow-sm border border-slate-200">
        <span className="text-sm font-bold text-indigo-700">
          {event.category}
        </span>
        <h1 className="mt-2 text-3xl font-black">{event.name}</h1>
        <p className="mt-3 text-slate-600">{event.venue}</p>
        <p className="mt-1 text-slate-500">
          {new Date(event.event_date).toLocaleString()}
        </p>
        <p className="mt-5">
          Available seats: <strong>{event.available_seats}</strong>
        </p>
        <form onSubmit={book} className="mt-8 max-w-sm space-y-4">
          <label className="block text-sm font-semibold">
            Tickets
            <input
              type="number"
              min="1"
              max={event.available_seats}
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
              className="mt-1 w-full rounded-xl border px-4 py-3"
            />
          </label>
          <div className="flex justify-between">
            <span>Total</span>
            <strong>₹{total.toFixed(2)}</strong>
          </div>
          <button
            disabled={
              event.available_seats < 1 ||
              new Date(event.event_date) <= new Date()
            }
            className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white disabled:opacity-40"
          >
            Confirm booking
          </button>
        </form>
        {message && (
          <p className="mt-4 rounded-lg bg-green-50 p-3 text-green-700">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>
        )}
      </section>
    </main>
  );
}
