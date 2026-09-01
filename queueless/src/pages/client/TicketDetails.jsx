// src/pages/client/TicketDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import API from "../../api/axiosInstance";
import Loading from "../../components/Loading";

const TicketDetails = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTicket = async () => {
    try {
      const res = await API.get(`/tickets/${id}`);
      setTicket(res.data.ticket);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
    const interval = setInterval(fetchTicket, 5000); // Polling active ticket
    return () => clearInterval(interval);
  }, [id]);

  if (loading) return <Loading />;
  if (!ticket) return <div className="text-center p-8">Ticket not found</div>;

  return (
    <div className="surface max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-8 shadow-xl text-center space-y-6">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Live Ticket</span>
      <h1 className="text-6xl font-black text-blue-600 tracking-tight">{ticket.ticketNumber || ticket.code}</h1>
      
      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Status</span>
          <span className="font-bold text-blue-600">{ticket.status}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Queue Position</span>
          <span className="font-bold">#{ticket.position || 1}</span>
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;
