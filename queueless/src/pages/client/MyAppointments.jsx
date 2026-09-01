// src/pages/client/MyAppointments.jsx
import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";
import { useToast } from "../../context/ToastContext";

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    serviceId: "",
    appointmentDate: "",
    appointmentTime: "",
  });

  const fetchData = async () => {
    try {
      const [appRes, servRes] = await Promise.all([
        API.get("/appointments/my"),
        API.get("/services")
      ]);
      setAppointments(getArrayResponse(appRes.data, "appointments"));
      setServices(getArrayResponse(servRes.data, "services"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await API.post("/appointments", {
        serviceId: formData.serviceId,
        date: `${formData.appointmentDate}T${formData.appointmentTime}`,
      });
      setFormData({ serviceId: "", appointmentDate: "", appointmentTime: "" });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Booking failed.", "error");
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      await API.delete(`/appointments/${id}`);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to cancel.", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      {/* Book Form */}
      <div className="surface bg-white rounded-xl shadow border border-slate-200 p-6">
        <h2 className="text-xl font-bold mb-4">Book New Appointment</h2>
        <form onSubmit={handleBook} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            value={formData.serviceId}
            onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
            className="border rounded-xl p-2.5 text-sm"
            required
          >
            <option value="">Select Service</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input
            type="date"
            value={formData.appointmentDate}
            onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
            className="border rounded-xl p-2.5 text-sm"
            required
          />
          <input
            type="time"
            value={formData.appointmentTime}
            onChange={(e) => setFormData({ ...formData, appointmentTime: e.target.value })}
            className="border rounded-xl p-2.5 text-sm"
            required
          />
          <button type="submit" className="bg-blue-600 text-white font-bold rounded-xl py-2.5 text-sm hover:bg-blue-700 transition">
            Confirm Booking
          </button>
        </form>
      </div>

      {/* Appointments List */}
      <div>
        <h2 className="text-xl font-bold mb-4">My Appointments</h2>
        {appointments.length === 0 ? (
          <EmptyState message="No appointments scheduled." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {appointments.map((a) => (
              <div key={a.id} className="surface bg-white rounded-xl shadow border border-slate-200 p-5 flex justify-between items-center stagger-item">
                <div>
                  <h3 className="font-bold text-slate-800">{a.Service?.name || "Service"}</h3>
                  <p className="text-xs text-slate-500 mt-1">📅 {new Date(a.date).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                    {a.status || "PENDING"}
                  </span>
                  <button onClick={() => handleCancel(a.id)} className="block text-xs text-rose-600 font-bold mt-2 hover:underline">
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAppointments;
