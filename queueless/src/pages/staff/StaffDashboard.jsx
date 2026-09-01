// src/pages/staff/StaffDashboard.jsx
import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";

const StaffDashboard = () => {
  const [currentTicket, setCurrentTicket] = useState(null);
  const [queues, setQueues] = useState([]);

  useEffect(() => {
    API.get("/queues").then((res) => setQueues(getArrayResponse(res.data, "queues"))).catch(console.error);
  }, []);

  const handleCallNext = async () => {
    try {
      const queue = queues.find((item) => item.isActive && item.waitingCount > 0);
      if (!queue) throw new Error("No waiting tickets.");
      const res = await API.post(`/queues/${queue.id}/call-next`);
      setCurrentTicket(res.data.ticket);
    } catch (err) {
      alert(err.response?.data?.message || "No waiting tickets.");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Staff Control Console</h1>
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
        <div>
          <h3 className="text-sm font-semibold text-slate-400">Now Serving</h3>
          <p className="text-5xl font-black text-blue-600 mt-2">
            {currentTicket ? currentTicket.code : "---"}
          </p>
        </div>
        <button
          onClick={handleCallNext}
          className="bg-green-600 hover:bg-green-700 text-white font-bold px-8 py-4 rounded-xl shadow-lg transition"
        >
          Call Next Customer
        </button>
      </div>
    </div>
  );
};

export default StaffDashboard;
