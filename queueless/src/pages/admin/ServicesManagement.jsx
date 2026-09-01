import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import { useToast } from "../../context/ToastContext";

const ServicesManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchServices = async () => {
    try {
      const res = await API.get("/services");
      setServices(getArrayResponse(res.data, "services"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchServices(); }, []);

  const handleToggle = async (id, isAvailable) => {
    try {
      await API.put(`/services/${id}`, { isAvailable: !isAvailable });
      fetchServices();
    } catch (err) {
      showToast("Failed to toggle availability", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="page-heading text-2xl font-bold">Services Control</h1>
      <div className="surface rounded-xl border divide-y">
        {services.map((s) => (
          <div key={s.id} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-800">{s.name}</p>
              <p className="text-xs text-slate-500">${s.price} • {s.duration} mins</p>
            </div>
            <button
              onClick={() => handleToggle(s.id, s.isAvailable)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${s.isAvailable ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}
            >
              {s.isAvailable ? "Available" : "Disabled"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServicesManagement;
