import React, { createContext, useContext, useEffect, useState } from "react";
import Toast from "../components/Toast";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => setToast({ message, type });
  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timeout);
  }, [toast]);

  return <ToastContext.Provider value={{ showToast }}>
    {children}
    <Toast message={toast?.message} type={toast?.type} onDismiss={() => setToast(null)} />
  </ToastContext.Provider>;
};

export const useToast = () => useContext(ToastContext);
