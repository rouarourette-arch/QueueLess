import React from "react";

const Toast = ({ message, type = "success", onDismiss }) => {
  if (!message) return null;

  const styles = type === "error"
    ? "border-rose-200 bg-rose-50 text-rose-800"
    : "border-teal-200 bg-teal-50 text-teal-800";

  return (
    <div className={`toast fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl ${styles}`} role="status">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80">{type === "error" ? "!" : "✓"}</span>
      <span className="flex-1">{message}</span>
      <button type="button" onClick={onDismiss} className="text-lg leading-none opacity-60 transition hover:opacity-100" aria-label="Dismiss notification">×</button>
    </div>
  );
};

export default Toast;
