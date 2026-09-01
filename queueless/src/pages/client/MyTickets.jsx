// src/pages/client/MyTickets.jsx
import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";
import { useToast } from "../../context/ToastContext";

const MyTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchTickets = async () => {
    try {
      const res = await API.get("/tickets/my");
      setTickets(getArrayResponse(res.data, "tickets"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this ticket?")) return;
    try {
      await API.delete(`/tickets/${id}`);
      fetchTickets();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to cancel ticket", "error");
    }
  };

  if (loading) return <Loading />;
  if (tickets.length === 0) return <EmptyState message="You have no ticket history." />;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">My Tickets</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tickets.map((t) => (
          <div key={t.id} className="surface bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex justify-between items-center stagger-item">
            <div>
              <span className="text-2xl font-black text-blue-600">{t.ticketNumber || t.code}</span>
              <p className="font-semibold text-slate-800">{t.Service?.name || "Service"}</p>
              <p className="text-xs text-slate-500">{new Date(t.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                t.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                t.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
              }`}>
                {t.status}
              </span>
              {['WAITING', 'CALLED'].includes(t.status) && (
                <button
                  onClick={() => handleCancel(t.id)}
                  className="block text-xs text-red-600 mt-2 font-bold hover:underline"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyTickets;
