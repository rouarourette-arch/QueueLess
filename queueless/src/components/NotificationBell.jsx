import React, { useState, useEffect } from "react";
import API from "../api/axiosInstance";
import { getArrayResponse } from "../api/responseUtils";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await API.get("/notifications");
      setNotifications(getArrayResponse(res.data, "notifications"));
    } catch (err) {
      console.error("Notifications error:", err);
      setNotifications([]);
    }
  };
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open notifications"
        aria-expanded={isOpen}
        className={`icon-button relative p-2 text-slate-300 hover:text-white rounded-full hover:bg-white/10 transition ${unreadCount ? "notification-bell-live" : ""}`}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-panel absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 z-50 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <h4 className="font-semibold text-slate-800 text-sm">Notifications</h4>
            <span className="text-xs text-slate-500">{unreadCount} unread</span>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="p-8 text-center"><div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">✓</div><p className="text-sm font-semibold text-slate-700">You’re all caught up</p><p className="mt-1 text-xs text-slate-500">No new notifications right now.</p></div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markAsRead(n.id)}
                  className={`p-4 text-sm cursor-pointer hover:bg-slate-50 transition relative ${
                    !n.isRead ? "bg-blue-50/50" : ""
                  }`}
                >
                  {!n.isRead && <span className="absolute left-2 top-5 h-2 w-2 rounded-full bg-teal-500" />}
                  <p className="font-semibold text-slate-800">{n.title || "Notification"}</p>
                  {n.message && n.title && <p className="mt-1 text-xs leading-relaxed text-slate-500">{n.message}</p>}
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(n.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
