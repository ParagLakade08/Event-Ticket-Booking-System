import { useEffect, useState } from "react";
import api from "../services/api";
import EventCard from "../components/EventCard";

export default function Home() {
  const [events, setEvents] = useState([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  async function load(search = "") {
    try {
      setError("");
      const { data } = await api.get(
        search ? `/events/search?q=${encodeURIComponent(search)}` : "/events",
      );
      setEvents(data.events);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load events. Is the API running?",
      );
    }
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <main className="max-w-6xl mx-auto px-5 py-10">
      <section className="rounded-3xl bg-gradient-to-r from-indigo-700 to-violet-600 p-8 md:p-12 text-white">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-indigo-100">
          Find your next experience
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl md:text-5xl font-black leading-tight">
          Good times start with a ticket.
        </h1>
        <p className="mt-4 max-w-xl text-indigo-100">
          Discover events, reserve your seats, and make memories.
        </p>
        <form
          className="mt-7 flex max-w-xl gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            load(q);
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search events, venues or categories"
            className="min-w-0 flex-1 rounded-xl px-4 py-3 text-slate-900 outline-none"
          />
          <button className="rounded-xl bg-slate-900 px-5 py-3 font-bold">
            Search
          </button>
        </form>
      </section>
      <div className="mt-10 flex items-end justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            What's happening
          </p>
          <h2 className="mt-1 text-2xl font-black">Upcoming events</h2>
        </div>
        <button
          onClick={() => {
            setQ("");
            load();
          }}
          className="text-sm font-semibold text-indigo-700"
        >
          Clear search
        </button>
      </div>
      {error && (
        <p className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
      )}
      {!error && events.length === 0 && (
        <p className="mt-6 text-slate-500">No upcoming events found.</p>
      )}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </main>
  );
}
