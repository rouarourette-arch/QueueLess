import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";

const ClientDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTicket, setActiveTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveTicket = async () => {
      try {
        const res = await API.get("/tickets/my");
        const tickets = getArrayResponse(res.data, "tickets");
        const active = tickets.find(t => ["WAITING", "CALLED", "IN_SERVICE"].includes(t.status));
        setActiveTicket(active || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchActiveTicket();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Personal dashboard</p>
        <h1 className="page-heading mt-2 text-3xl font-bold">Welcome back, {user?.name}!</h1>
        <p className="page-subtitle text-sm">Here is your live status summary.</p>
      </div>

      {activeTicket ? (
        <div className="active-ticket rounded-2xl p-6 text-white shadow-xl">
          <div className="flex justify-between items-start">
            <div>
              <span className="bg-white/20 text-xs px-3 py-1 rounded-full font-bold">Active Ticket</span>
              <h2 className="text-5xl font-black mt-2">{activeTicket.ticketNumber || activeTicket.code}</h2>
              <p className="mt-1 font-medium">{activeTicket.Service?.name || "Service"}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-blue-200">Current Position</span>
              <p className="text-3xl font-bold">#{activeTicket.position || 1}</p>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center">
            <span className="text-sm font-medium">Est. Wait: {activeTicket.estimatedWaitTime || 15} mins</span>
            <Link
              to={`/client/tickets/${activeTicket.id}`}
              className="bg-white text-blue-600 px-4 py-2 rounded-xl text-sm font-bold shadow hover:bg-slate-100 transition"
            >
              View Ticket Details
            </Link>
          </div>
        </div>
      ) : (
        <div className="surface bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
          <h3 className="text-xl font-bold">No Active Ticket</h3>
          <p className="text-slate-500 text-sm">You are currently not waiting in any virtual line.</p>
          <Link
            to="/client/join-queue"
            className="inline-block bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-blue-700 transition"
          >
            Join a Queue Now
          </Link>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;
