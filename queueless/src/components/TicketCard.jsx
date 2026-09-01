import React from "react";
import { useNavigate } from "react-router-dom";

const TicketCard = ({ ticket, onCancel }) => {
  const navigate = useNavigate();

  const getStatusColor = (status) => {
    switch (status) {
      case "WAITING": return "bg-amber-100 text-amber-800 border-amber-300";
      case "CALLED": return "bg-blue-100 text-blue-800 border-blue-300";
      case "IN_SERVICE": return "bg-purple-100 text-purple-800 border-purple-300";
      case "COMPLETED": return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "SKIPPED": return "bg-slate-100 text-slate-800 border-slate-300";
      case "CANCELLED":
      case "NO_SHOW": return "bg-rose-100 text-rose-800 border-rose-300";
      default: return "bg-slate-100 text-slate-800 border-slate-300";
    }
  };

  return (
    <div className="surface rounded-xl p-5 flex flex-col justify-between stagger-item transition">
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ticket Code</span>
          <h3 className="text-3xl font-black text-slate-800">{ticket.ticketNumber || ticket.code}</h3>
        </div>
        <span className={`status-badge border ${getStatusColor(ticket.status)}`}>
          {ticket.status}
        </span>
      </div>

      <div className="space-y-1.5 mb-5 text-sm">
        <p className="text-slate-600"><strong className="text-slate-800">Service:</strong> {ticket.Service?.name || ticket.serviceName || "N/A"}</p>
        <p className="text-slate-600"><strong className="text-slate-800">Queue:</strong> {ticket.Queue?.name || ticket.queueName || "N/A"}</p>
        <p className="text-slate-600"><strong className="text-slate-800">Position:</strong> #{ticket.position || "-"}</p>
        <p className="text-slate-600"><strong className="text-slate-800">Est. Wait:</strong> {ticket.estimatedWaitTime || 15} mins</p>
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-100">
        <button
          onClick={() => navigate(`/client/tickets/${ticket.id}`)}
          className="btn-primary flex-1 text-white font-semibold text-sm py-2 rounded-lg transition"
        >
          Details
        </button>
        {onCancel && ["WAITING", "CALLED"].includes(ticket.status) && (
          <button
            onClick={() => onCancel(ticket.id)}
            className="btn-danger px-3 font-semibold text-sm py-2 rounded-lg transition"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default TicketCard;