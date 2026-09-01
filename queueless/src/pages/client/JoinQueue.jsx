import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import { useToast } from "../../context/ToastContext";

const JoinQueue = () => {
  const [organizations, setOrganizations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [queues, setQueues] = useState([]);

  const [selectedOrg, setSelectedOrg] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [selectedQueue, setSelectedQueue] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const navigate = useNavigate();

  useEffect(() => {
    API.get("/organizations").then((res) => setOrganizations(getArrayResponse(res.data, "organizations")));
  }, []);

  useEffect(() => {
    if (selectedOrg) {
      API.get(`/branches?organizationId=${selectedOrg}`).then((res) =>
        setBranches(getArrayResponse(res.data, "branches"))
      );
    }
  }, [selectedOrg]);

  useEffect(() => {
    if (selectedOrg) {
      API.get(`/services?organizationId=${selectedOrg}`).then((res) =>
        setServices(getArrayResponse(res.data, "services"))
      );
    }
  }, [selectedOrg]);

  useEffect(() => {
    if (selectedBranch) {
      API.get(`/queues?branchId=${selectedBranch}`).then((res) =>
        setQueues(getArrayResponse(res.data, "queues"))
      );
    }
  }, [selectedBranch]);

  const handleJoin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await API.post("/tickets", {
        serviceId: selectedService,
        queueId: selectedQueue,
      });
      const ticket = res.data.ticket;
      navigate(`/client/tickets/${ticket.id}`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to join queue", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="surface max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
      <h2 className="text-2xl font-bold mb-6">Join Virtual Queue</h2>
      <form onSubmit={handleJoin} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Organization</label>
          <select
            value={selectedOrg}
            onChange={(e) => { setSelectedOrg(e.target.value); setSelectedBranch(""); setSelectedService(""); setSelectedQueue(""); }}
            className="w-full border rounded-xl p-3"
            required
          >
            <option value="">Select Organization</option>
            {organizations.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Branch</label>
          <select
            value={selectedBranch}
            onChange={(e) => { setSelectedBranch(e.target.value); setSelectedQueue(""); }}
            className="w-full border rounded-xl p-3"
            disabled={!selectedOrg}
            required
          >
            <option value="">Select Branch</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Service</label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="w-full border rounded-xl p-3"
            disabled={!selectedBranch}
            required
          >
            <option value="">Select Service</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Queue</label>
          <select
            value={selectedQueue}
            onChange={(e) => setSelectedQueue(e.target.value)}
            className="w-full border rounded-xl p-3"
            disabled={!selectedService}
            required
          >
            <option value="">Select Active Queue</option>
            {queues.map((q) => (
              <option key={q.id} value={q.id}>{q.name}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting || !selectedQueue}
          className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition disabled:opacity-50 mt-4"
        >
          {submitting ? "Processing..." : "Confirm & Get Ticket"}
        </button>
      </form>
    </div>
  );
};

export default JoinQueue;
