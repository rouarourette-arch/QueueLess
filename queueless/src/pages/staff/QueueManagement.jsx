import React, { useState, useEffect, useContext } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import { AuthContext } from "../../context/AuthContext";
import QueueCard from "../../components/QueueCard";
import Loading from "../../components/Loading";
import Toast from "../../components/Toast";

const QueueManagement = () => {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyQueueId, setBusyQueueId] = useState(null);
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

  useEffect(() => {
    fetchQueues();
  }, []);

  const handleCallNext = async (queueId) => {
    if (busyQueueId || !user?.branchId || !queues.some((queue) => queue.id === queueId && queue.branchId === user.branchId)) return;
    setBusyQueueId(queueId);
    setError("");
    try {
      await API.post(`/queues/${queueId}/call-next`);
      await fetchQueues();
      setSuccess("Next customer called successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Error calling next ticket."));
    } finally {
      setBusyQueueId(null);
    }
  };

  const handleToggleStatus = async (queueId, isActive) => {
    try {
      setError("");
      await API.put(`/queues/${queueId}`, { isActive: !isActive });
      await fetchQueues();
      setSuccess(`Queue ${isActive ? "deactivated" : "activated"}.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update queue."));
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <Toast message={success} onDismiss={() => setSuccess("")} />
      <div>
        <h1 className="page-heading text-2xl font-bold">Assigned Queues</h1>
        <p className="page-subtitle">Manage queues for {queues[0]?.Branch?.name || "your assigned branch"}.</p>
      </div>
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
      {!user?.branchId ? (
        <div className="surface p-6 text-center text-sm font-medium text-amber-800 bg-amber-50">No branch is assigned to your account. Please contact an administrator.</div>
      ) : queues.length === 0 ? (
        <div className="surface p-6 text-center text-sm text-slate-600">No queues are assigned to your branch.</div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {queues.map((q) => (
          <QueueCard
            key={q.id}
            queue={q}
            onCallNext={handleCallNext}
            onToggleStatus={handleToggleStatus}
            busyQueueId={busyQueueId}
          />
        ))}
      </div>
      )}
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

export default QueueManagement;
