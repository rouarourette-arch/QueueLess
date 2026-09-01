// src/pages/staff/StaffDashboard.jsx
import React, { useState, useEffect, useContext } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import { AuthContext } from "../../context/AuthContext";
import Toast from "../../components/Toast";

const StaffDashboard = () => {
  const [currentTicket, setCurrentTicket] = useState(null);
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [callingNext, setCallingNext] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { user } = useContext(AuthContext);

  const fetchQueues = async () => {
    try {
      setError("");
      const res = await API.get("/queues");
      setQueues(getArrayResponse(res.data, "queues"));
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load your queues."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchQueues(); }, []);

  const handleCallNext = async () => {
    if (callingNext || !user?.branchId) return;
    try {
      setCallingNext(true);
      setError("");
      const queue = queues.find((item) => item.branchId === user.branchId && item.isActive && item.waitingCount > 0);
      if (!queue) throw new Error("No waiting tickets.");
      const res = await API.post(`/queues/${queue.id}/call-next`);
      setCurrentTicket(res.data.ticket);
      await fetchQueues();
      setSuccess(`Ticket ${res.data.ticket.code || res.data.ticket.ticketNumber} is now being called.`);
    } catch (err) {
      setError(getErrorMessage(err, "No waiting tickets."));
    } finally {
      setCallingNext(false);
    }
  };

  if (loading) return <div className="surface p-8 text-sm text-slate-500">Loading your queues...</div>;

  return (
    <div className="space-y-6">
      <Toast message={success} onDismiss={() => setSuccess("")} />
      <div className="page-enter flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Operations workspace</p><h1 className="page-heading mt-2 text-3xl font-bold">Staff Control Console</h1><p className="page-subtitle">Manage your queues and serve customers efficiently.</p></div><span className="status-badge status-live bg-emerald-100 text-emerald-800">Operational</span></div>
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
      {!user?.branchId && <div className="surface p-6 text-center text-sm font-medium text-amber-800 bg-amber-50">No branch is assigned to your account. Please contact an administrator.</div>}
      <div className="surface p-8 rounded-2xl flex justify-between items-center gap-6">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Now Serving</h3>
          <p className="text-5xl font-black text-blue-600 mt-2">
            {currentTicket ? currentTicket.code : "---"}
          </p>
        </div>
        <button
          onClick={handleCallNext}
          disabled={callingNext || !user?.branchId || !queues.some((queue) => queue.branchId === user.branchId && queue.isActive && queue.waitingCount > 0)}
          className="btn-success disabled:opacity-50 text-white font-bold px-8 py-4 rounded-xl transition"
        >
          {callingNext ? "Calling..." : "Call Next Customer"}
        </button>
      </div>
      <div className="surface p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">My Branch</p>
        <p className="mt-1 text-lg font-bold text-slate-900">{queues[0]?.Branch?.name || (user?.branchId ? "Assigned branch" : "Not assigned")}</p>
        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-400">My Queues</p>
        {queues.length ? <div className="mt-3 flex flex-wrap gap-2">{queues.map((queue) => <span key={queue.id} className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">{queue.name}</span>)}</div> : <p className="mt-2 text-sm text-slate-500">No queues are assigned to your branch.</p>}
      </div>
    </div>
  );
};

const getErrorMessage = (err, fallback) => {
  const status = err.response?.status;
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You are not authorized to manage this queue.";
  if (status === 404) return err.response?.data?.message || "Queue not found.";
  if (status >= 500) return "Queue service is temporarily unavailable. Please try again.";
  return err.response?.data?.message || fallback;
};

export default StaffDashboard;
