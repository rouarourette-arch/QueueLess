import React from "react";
import { useNavigate } from "react-router-dom";

const ServiceCard = ({ service, onJoinQueue, onBookAppointment }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow border border-slate-200 p-5 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-slate-800">{service.name}</h3>
          <span className="text-sm font-black text-blue-600">${service.price || 0}</span>
        </div>
        <p className="text-xs text-slate-500 mb-3">{service.description || "No description provided."}</p>
        
        <div className="flex items-center gap-4 text-xs text-slate-600 mb-4">
          <span>⏱ {service.duration || 15} mins</span>
          <span>⭐ {service.avgRating ? service.avgRating.toFixed(1) : "N/A"}</span>
        </div>
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-100">
        <button
          onClick={() => onJoinQueue ? onJoinQueue(service.id) : navigate("/client/join-queue")}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-2 rounded-lg transition"
        >
          Join Queue
        </button>
        <button
          onClick={() => onBookAppointment ? onBookAppointment(service.id) : navigate("/client/appointments")}
          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm py-2 rounded-lg transition"
        >
          Book Appt
        </button>
      </div>
    </div>
  );
};

export default ServiceCard;