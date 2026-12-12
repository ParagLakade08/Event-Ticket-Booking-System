import { useEffect, useState } from "react";
import api from "../services/api";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  async function load() {
    const { data } = await api.get("/bookings/me");
    setBookings(data.bookings);
  }
  useEffect(() => {
    load().catch(() => setMessage("Could not load bookings."));
  }, []);
  async function cancel(id) {
    try {
      await api.post(`/bookings/${id}/cancel`);
      setMessage("Booking cancelled and seats restored.");
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Cancellation failed.");
    }
  }
  return (
    <main className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-3xl font-black">My bookings</h1>
      {message && (
        <p className="mt-4 rounded-lg bg-indigo-50 p-3 text-indigo-700">
          {message}
        </p>
      )}
      <div className="mt-6 space-y-4">
        {bookings.map((b) => (
          <article key={b.id} className="rounded-2xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{b.event_name}</h2>
                <p className="text-sm text-slate-500">
                  {b.venue} · {new Date(b.event_date).toLocaleString()}
                </p>
              </div>
              <span
                className={`h-fit rounded-full px-3 py-1 text-xs font-bold ${b.status === "confirmed" ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}
              >
                {b.status}
              </span>
            </div>
            <p className="mt-3 text-sm">
              Tickets: {b.tickets} · Total: ₹{Number(b.total_price).toFixed(2)}
            </p>
            {b.status === "confirmed" &&
              new Date(b.event_date) > new Date() && (
                <button
                  onClick={() => cancel(b.id)}
                  className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-600"
                >
                  Cancel booking
                </button>
              )}
          </article>
        ))}
        {bookings.length === 0 && (
          <p className="text-slate-500">You have no bookings yet.</p>
        )}
      </div>
    </main>
  );
}

async function testDuplicateCancellation(id) {
  try {
    const response = await api.post(`/bookings/${id}/cancel`);
    console.log("Response:", response.data);
  } catch (error) {
    console.log("Status:", error.response?.status);
    console.log("Response:", error.response?.data);
  }
}
