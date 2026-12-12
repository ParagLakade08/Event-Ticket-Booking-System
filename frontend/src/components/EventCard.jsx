import { Link } from 'react-router-dom';

const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
export default function EventCard({ event }) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
    <div className="flex justify-between gap-3"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">{event.category}</span><span className="text-xs text-slate-500">{event.available_seats} seats left</span></div>
    <h2 className="mt-4 text-xl font-bold">{event.name}</h2>
    <p className="mt-2 text-sm text-slate-600">{event.venue}</p>
    <p className="mt-1 text-sm text-slate-500">{new Date(event.event_date).toLocaleString()}</p>
    <div className="mt-5 flex items-center justify-between"><strong>{money(event.ticket_price)}</strong><Link className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700" to={`/events/${event.id}`}>View event</Link></div>
  </article>;
}
