import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import { useToast } from "../../context/ToastContext";

const Branches = () => {
  const [branches, setBranches] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [formData, setFormData] = useState({ name: "", address: "", organizationId: "" });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchData = async () => {
    try {
      const [bRes, oRes] = await Promise.all([API.get("/branches"), API.get("/organizations")]);
      setBranches(getArrayResponse(bRes.data, "branches"));
      setOrgs(getArrayResponse(oRes.data, "organizations"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/branches", formData);
      setFormData({ name: "", address: "", organizationId: "" });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Error creating branch", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete branch?")) return;
    try {
      await API.delete(`/branches/${id}`);
      fetchData();
    } catch (err) {
      showToast("Failed to delete branch", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="page-heading text-2xl font-bold">Branch Management</h1>
      <form onSubmit={handleSubmit} className="surface p-4 rounded-xl border flex flex-col md:flex-row gap-4">
        <input
          type="text"
          placeholder="Branch Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="border p-2.5 rounded-xl flex-1 text-sm"
          required
        />
        <input
          type="text"
          placeholder="Address"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          className="border p-2.5 rounded-xl flex-1 text-sm"
          required
        />
        <select
          value={formData.organizationId}
          onChange={(e) => setFormData({ ...formData, organizationId: e.target.value })}
          className="border p-2.5 rounded-xl text-sm"
          required
        >
          <option value="">Select Organization</option>
          {orgs.map((o) => (<option key={o.id} value={o.id}>{o.name}</option>))}
        </select>
        <button type="submit" className="bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm">Add Branch</button>
      </form>

      <div className="surface rounded-xl border divide-y">
        {branches.map((b) => (
          <div key={b.id} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-800">{b.name}</p>
              <p className="text-xs text-slate-500">{b.address}</p>
            </div>
            <button onClick={() => handleDelete(b.id)} className="text-rose-600 font-bold text-sm">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Branches;
