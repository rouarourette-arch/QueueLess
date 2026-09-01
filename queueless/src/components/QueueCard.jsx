import React from "react";

const QueueCard = ({ queue, onCallNext, onToggleStatus }) => {
  return (
    <div className="bg-white rounded-xl shadow border border-slate-200 p-5 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-bold text-slate-800">{queue.name}</h3>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${queue.isActive ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
            {queue.isActive ? "ACTIVE" : "INACTIVE"}
          </span>
        </div>
        <p className="text-xs text-slate-500 mb-4">{queue.Branch?.name || "Branch"}</p>

        <div className="grid grid-cols-2 gap-3 mb-5 text-center">
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
            <span className="text-xs text-slate-500 block">Waiting</span>
            <span className="text-xl font-bold text-slate-800">{queue.waitingCount || 0}</span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
            <span className="text-xs text-slate-500 block">Serving</span>
            <span className="text-xl font-bold text-blue-600">{queue.currentTicket || "---"}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-100">
        {onCallNext && (
          <button
            onClick={() => onCallNext(queue.id)}
            disabled={!queue.isActive || queue.waitingCount === 0}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm py-2 rounded-lg transition"
          >
            Call Next
          </button>
        )}
        {onToggleStatus && (
          <button
            onClick={() => onToggleStatus(queue.id, queue.isActive)}
            className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2 rounded-lg transition"
          >
            {queue.isActive ? "Deactivate" : "Activate"}
          </button>
        )}
      </div>
    </div>
  );
};

export default QueueCard;
