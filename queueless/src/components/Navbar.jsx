// src/components/Navbar.jsx
import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="app-navbar text-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-3">
            <Link to="/" className="brand-mark text-2xl font-black">
              Queue<span className="text-white">Less</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-slate-300 hover:text-white font-medium text-sm">
              Home
            </Link>
            <Link to="/client/services" className="text-slate-300 hover:text-white font-medium text-sm">
              Services
            </Link>

            {user ? (
              <>
                <Link
                  to={
                    user.role === "ADMIN"
                      ? "/admin/dashboard"
                      : user.role === "STAFF"
                      ? "/staff/dashboard"
                      : "/client/dashboard"
                  }
                  className="text-slate-300 hover:text-white font-medium text-sm"
                >
                  Dashboard
                </Link>
                <NotificationBell />
                <div className="flex items-center space-x-3 pl-4 border-l border-slate-800">
                  <span className="text-[10px] bg-white/10 px-2.5 py-1 rounded-full text-cyan-200 font-bold uppercase tracking-wider">
                    {user.role}
                  </span>
                  <span className="text-sm font-semibold">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="border border-rose-300/20 bg-rose-500/10 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 hover:text-white"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-slate-300 hover:text-white font-medium text-sm px-3 py-2"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-400 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-menu md:hidden bg-slate-900 px-4 pt-2 pb-4 space-y-2 border-t border-slate-700">
          <Link to="/" className="block text-slate-200 py-2">Home</Link>
          <Link to="/client/services" className="block text-slate-200 py-2">Services</Link>
          {user ? (
            <>
              <Link to={user.role === "ADMIN" ? "/admin/dashboard" : user.role === "STAFF" ? "/staff/dashboard" : "/client/dashboard"} className="block text-slate-200 py-2">Dashboard</Link>
              <button onClick={handleLogout} className="w-full text-left text-red-400 py-2">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block text-slate-200 py-2">Login</Link>
              <Link to="/register" className="block text-blue-400 font-bold py-2">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;