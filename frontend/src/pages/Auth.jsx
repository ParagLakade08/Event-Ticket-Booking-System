import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {}
export function Register() {}
function Field({ label, type = "text", value, onChange }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        required
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
      />
    </label>
  );
}
function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="px-5 py-14">
      <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-black">{title}</h1>
        <p className="mt-2 mb-6 text-sm text-slate-500">{subtitle}</p>
        {children}
      </section>
    </main>
  );
}
