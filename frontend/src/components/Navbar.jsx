import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return <header className="bg-white border-b border-slate-200">
    <nav className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
      <Link to="/" className="text-xl font-black tracking-tight text-indigo-700">evently<span className="text-slate-900">.</span></Link>
      <div className="flex items-center gap-4 text-sm font-semibold">
        <NavLink to="/" className="hover:text-indigo-700">Explore</NavLink>
        {user && <NavLink to="/bookings" className="hover:text-indigo-700">My bookings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin" className="hover:text-indigo-700">Admin</NavLink>}
        {user ? <><span className="hidden sm:inline text-slate-500">Hi, {user.name}</span><button onClick={logout} className="rounded-lg bg-slate-900 px-3 py-2 text-white">Log out</button></>
          : <><Link to="/login" className="hover:text-indigo-700">Log in</Link><Link to="/register" className="rounded-lg bg-indigo-600 px-3 py-2 text-white">Sign up</Link></>}
      </div>
    </nav>
  </header>;
}
