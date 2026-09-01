import React from "react";

const QueueCard = ({ queue, onCallNext, onToggleStatus, busyQueueId }) => {
  const isBusy = busyQueueId === queue.id;
  return (
    <div className="surface queue-card rounded-xl p-5 flex flex-col justify-between stagger-item">
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-bold tracking-tight text-slate-900">{queue.name}</h3>
          <span className={`status-badge ${queue.isActive ? "status-live bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
            {queue.isActive ? "ACTIVE" : "INACTIVE"}
          </span>
        </div>
        <p className="text-xs font-medium text-slate-500 mb-5">{queue.Branch?.name || "Branch"}</p>

        <div className="grid grid-cols-2 gap-3 mb-5 text-center">
          <div className="queue-metric bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Waiting</span>
            <span className="text-2xl font-black text-slate-900">{queue.waitingCount || 0}</span>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Now serving</span>
            <span className="text-xl font-black text-teal-700">{queue.currentTicket || "---"}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-100">
        {onCallNext && (
          <button
            onClick={() => onCallNext(queue.id)}
            disabled={!queue.isActive || queue.waitingCount === 0 || isBusy}
            className="btn-success flex-1 disabled:opacity-50 text-white font-semibold text-sm py-2 rounded-lg transition"
          >
            {isBusy ? "Calling..." : "Call Next"}
          </button>
        )}
        {onToggleStatus && (
          <button
            onClick={() => onToggleStatus(queue.id, queue.isActive)}
            disabled={isBusy}
            className="px-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-semibold text-sm py-2 rounded-lg transition"
          >
            {queue.isActive ? "Deactivate" : "Activate"}
          </button>
        )}
      </div>
    </div>
  );
};

export default QueueCard;
