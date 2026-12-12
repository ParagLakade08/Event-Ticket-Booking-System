import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    }
  }
  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your bookings">
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Email"
          type="email"
          value={form.email}
          onChange={(v) => setForm({ ...form, email: v })}
        />
        <Field
          label="Password"
          type="password"
          value={form.password}
          onChange={(v) => setForm({ ...form, password: v })}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white">
          Log in
        </button>
        <p className="text-center text-sm text-slate-500">
          New here?{" "}
          <Link className="font-bold text-indigo-700" to="/register">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    try {
      await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    }
  }
  return (
    <AuthLayout
      title="Create your account"
      subtitle="A few details and you're ready to go"
    >
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Full name"
          value={form.name}
          onChange={(v) => setForm({ ...form, name: v })}
        />
        <Field
          label="Email"
          type="email"
          value={form.email}
          onChange={(v) => setForm({ ...form, email: v })}
        />
        <Field
          label="Password (minimum 8 characters)"
          type="password"
          value={form.password}
          onChange={(v) => setForm({ ...form, password: v })}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white">
          Create account
        </button>
        <p className="text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link className="font-bold text-indigo-700" to="/login">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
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
