import React from "react";

const EmptyState = ({ message = "No data found.", actionText, onAction }) => {
  return (
    <div className="surface page-enter flex flex-col items-center justify-center p-8 text-center my-4">
      <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-700 mb-4 rotate-3">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      </div>
      <p className="text-slate-600 font-medium">{message}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="btn-primary mt-4 px-4 py-2 text-white font-semibold text-sm rounded-lg transition"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;