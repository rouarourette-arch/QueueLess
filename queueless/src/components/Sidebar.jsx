// src/components/Sidebar.jsx
import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Sidebar = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  if (!user) return null;

  const getLinks = () => {
    switch (user.role) {
      case "CLIENT":
        return [
          { label: "Dashboard", path: "/client/dashboard" },
          { label: "Join Queue", path: "/client/join-queue" },
          { label: "My Tickets", path: "/client/tickets" },
          { label: "Appointments", path: "/client/appointments" },
          { label: "Services", path: "/client/services" },
          { label: "Reviews", path: "/client/reviews" },
        ];
      case "STAFF":
        return [
          { label: "Dashboard", path: "/staff/dashboard" },
          { label: "Queue Management", path: "/staff/queues" },
          { label: "Ticket Operations", path: "/staff/tickets" },
          { label: "Appointments", path: "/staff/appointments" },
        ];
      case "ADMIN":
        return [
          { label: "Dashboard", path: "/admin/dashboard" },
          { label: "Organizations", path: "/admin/organizations" },
          { label: "Branches", path: "/admin/branches" },
          { label: "Services", path: "/admin/services" },
          { label: "Users", path: "/admin/users" },
          { label: "Payments", path: "/admin/payments" },
        ];
      default:
        return [];
    }
  };

  return (
    <aside className="app-sidebar hidden md:flex w-64 shrink-0 border-r text-slate-300 min-h-[calc(100vh-4rem)] p-4 flex-col justify-between">
      <div className="space-y-1">
        <div className="mb-8 px-3 pt-1 text-xl font-black tracking-tight text-white">Queue<span className="text-teal-300">Less</span><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.2em] text-slate-500">Operations hub</p></div>
        <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          {user.role} Navigation
        </p>
        {getLinks().map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`sidebar-link flex items-center px-3 py-2.5 rounded-xl font-medium text-sm transition ${
                isActive
                  ? "bg-blue-600 text-white font-semibold shadow-md"
                  : "hover:bg-slate-800 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50">
        <p className="text-xs text-slate-400">Logged in as:</p>
        <p className="text-sm font-bold text-white truncate">{user.name}</p>
        <p className="text-xs text-blue-400 font-mono truncate">{user.email}</p>
      </div>
    </aside>
  );
};

export default Sidebar;