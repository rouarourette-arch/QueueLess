import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import { useToast } from "../../context/ToastContext";

const AppointmentsManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchAppointments = async () => {
    try {
      const res = await API.get("/appointments");
      setAppointments(getArrayResponse(res.data, "appointments"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/appointments/${id}/status`, { status });
      fetchAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update appointment status.", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="page-heading text-2xl font-bold">Appointments Management</h1>
      <div className="surface table-scroll">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th className="p-4">Client</th>
              <th className="p-4">Service</th>
              <th className="p-4">Date & Time</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {appointments.map((a) => (
              <tr key={a.id}>
                <td className="p-4 font-semibold">{a.User?.name || "Client"}</td>
                <td className="p-4">{a.Service?.name || "Service"}</td>
                <td className="p-4">{a.appointmentDate} at {a.appointmentTime}</td>
                <td className="p-4">
                  <span className="status-badge bg-blue-100 text-blue-800">
                    {a.status}
                  </span>
                </td>
                <td className="p-4 space-x-2">
                  <button onClick={() => handleStatusChange(a.id, "CONFIRMED")} className="text-xs font-bold text-emerald-600">Confirm</button>
                  <button onClick={() => handleStatusChange(a.id, "CANCELLED")} className="text-xs font-bold text-rose-600">Cancel</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AppointmentsManagement;
