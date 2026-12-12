import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import { Login, Register } from './pages/Auth';
import EventDetails from './pages/EventDetails';
import Bookings from './pages/Bookings';
import Admin from './pages/Admin';

export default function App() {
  return <AuthProvider><BrowserRouter><Navbar /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/events/:id" element={<EventDetails />} />
    <Route path="/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
    <Route path="/admin" element={<ProtectedRoute admin><Admin /></ProtectedRoute>} />
    <Route path="*" element={<main className="p-10 text-center">Page not found.</main>} />
  </Routes><footer className="mt-16 border-t bg-white py-6 text-center text-sm text-slate-500">Evently · Event Ticket Booking System</footer></BrowserRouter></AuthProvider>;
}
