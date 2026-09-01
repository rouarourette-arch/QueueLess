import React from "react";

const Loading = ({ message = "Loading..." }) => {
  return (
    <div className="page-enter w-full space-y-4 p-4 sm:p-8" aria-live="polite">
      <div className="skeleton h-8 w-48 rounded-lg" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface p-5 space-y-4"><div className="skeleton h-3 w-20 rounded" /><div className="skeleton h-10 w-24 rounded" /><div className="skeleton h-3 w-32 rounded" /></div>
        <div className="surface p-5 space-y-4"><div className="skeleton h-3 w-20 rounded" /><div className="skeleton h-10 w-24 rounded" /><div className="skeleton h-3 w-32 rounded" /></div>
        <div className="surface p-5 space-y-4"><div className="skeleton h-3 w-20 rounded" /><div className="skeleton h-10 w-24 rounded" /><div className="skeleton h-3 w-32 rounded" /></div>
      </div>
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
};

export default Loading;