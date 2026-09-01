import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import QueueCard from "../../components/QueueCard";
import Loading from "../../components/Loading";

const QueueManagement = () => {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQueues = async () => {
    try {
      const res = await API.get("/queues");
      setQueues(getArrayResponse(res.data, "queues"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueues();
  }, []);

  const handleCallNext = async (queueId) => {
    try {
      await API.post(`/queues/${queueId}/call-next`);
      fetchQueues();
    } catch (err) {
      alert(err.response?.data?.message || "Error calling next ticket.");
    }
  };

  const handleToggleStatus = async (queueId, isActive) => {
    try {
      await API.put(`/queues/${queueId}`, { isActive: !isActive });
      fetchQueues();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update queue.");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Assigned Queues</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {queues.map((q) => (
          <QueueCard
            key={q.id}
            queue={q}
            onCallNext={handleCallNext}
            onToggleStatus={handleToggleStatus}
          />
        ))}
      </div>
    </div>
  );
};

export default QueueManagement;
