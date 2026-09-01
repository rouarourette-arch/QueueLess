import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import { useToast } from "../../context/ToastContext";

const TicketManagement = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchTickets = async () => {
    try {
      const res = await API.get("/tickets");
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

  const updateStatus = async (id, action) => {
    try {
      await API.post(`/tickets/${id}/${action}`);
      fetchTickets();
    } catch (err) {
      showToast(err.response?.data?.message || "Action failed.", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="page-heading text-2xl font-bold">Active Tickets Management</h1>
      <div className="surface table-scroll">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th className="p-4">Ticket</th>
              <th className="p-4">Service</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tickets.map((t) => (
              <tr key={t.id}>
                <td className="p-4 font-bold text-slate-800">{t.ticketNumber || t.code}</td>
                <td className="p-4">{t.Service?.name || "Service"}</td>
                <td className="p-4">
                  <span className="status-badge bg-slate-100 text-slate-700">
                    {t.status}
                  </span>
                </td>
                <td className="p-4 space-x-2">
                  <button onClick={() => updateStatus(t.id, "call")} className="text-xs font-bold text-blue-600">Call</button>
                  <button onClick={() => updateStatus(t.id, "start")} className="text-xs font-bold text-purple-600">Start</button>
                  <button onClick={() => updateStatus(t.id, "complete")} className="text-xs font-bold text-emerald-600">Complete</button>
                  <button onClick={() => updateStatus(t.id, "skip")} className="text-xs font-bold text-slate-500">Skip</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TicketManagement;
