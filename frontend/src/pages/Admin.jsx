import { useEffect, useState } from "react";
import api from "../services/api";

const empty = {
  event_code: "",
  name: "",
  venue: "",
  category: "",
  event_date: "",
  ticket_price: "",
  total_seats: "",
};
export default function Admin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(empty);
  const [notice, setNotice] = useState("");
  async function load() {
    const { data } = await api.get("/events");
    setEvents(data.events);
  }
  useEffect(() => {
    load().catch(() => setNotice("Could not load events."));
  }, []);
  async function submit(e) {
    e.preventDefault();
    try {
      await api.post("/events", {
        ...form,
        ticket_price: Number(form.ticket_price),
        total_seats: Number(form.total_seats),
        event_date: new Date(form.event_date).toISOString(),
      });
      setForm(empty);
      setNotice("Event created.");
      await load();
    } catch (err) {
      setNotice(err.response?.data?.message || "Could not create event.");
    }
  }
  async function remove(id) {
    if (!confirm("Delete this event?")) return;
    try {
      await api.delete(`/events/${id}`);
      setNotice("Event deleted.");
      await load();
    } catch (err) {
      setNotice(err.response?.data?.message || "Delete failed.");
    }
  }
  async function addSeats(id) {
    const seats = Number(prompt("How many additional seats?"));
    if (!Number.isInteger(seats) || seats <= 0) return;
    try {
      await api.post(`/events/${id}/add-seats`, { seats });
      setNotice("Seats added.");
      await load();
    } catch (err) {
      setNotice(err.response?.data?.message || "Could not add seats.");
    }
  }
  return (
    <main className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="text-3xl font-black">Admin dashboard</h1>
      {notice && (
        <p className="mt-4 rounded-lg bg-indigo-50 p-3 text-indigo-700">
          {notice}
        </p>
      )}
      <section className="mt-7 rounded-2xl border bg-white p-6">
        <h2 className="text-xl font-bold">Create event</h2>
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            ["event_code", "Event code"],
            ["name", "Event name"],
            ["venue", "Venue"],
            ["category", "Category"],
            ["event_date", "Date and time"],
            ["ticket_price", "Ticket price"],
            ["total_seats", "Total seats"],
          ].map(([key, label]) => (
            <label key={key} className="text-sm font-semibold">
              {label}
              <input
                required
                type={
                  key === "event_date"
                    ? "datetime-local"
                    : key === "ticket_price" || key === "total_seats"
                      ? "number"
                      : "text"
                }
                min={
                  key === "ticket_price" || key === "total_seats"
                    ? 0
                    : undefined
                }
                step={key === "ticket_price" ? "0.01" : undefined}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="mt-1 w-full rounded-lg border px-3 py-2"
              />
            </label>
          ))}
          <button className="rounded-lg bg-indigo-600 px-4 py-3 font-bold text-white sm:col-span-2">
            Create event
          </button>
        </form>
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-bold">Manage upcoming events</h2>
        <div className="mt-4 space-y-3">
          {events.map((e) => (
            <article
              key={e.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4"
            >
              <div>
                <strong>{e.name}</strong>
                <p className="text-sm text-slate-500">
                  {e.event_code} · {e.available_seats}/{e.total_seats} seats
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => addSeats(e.id)}
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  Add seats
                </button>
                <button
                  onClick={() => remove(e.id)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
