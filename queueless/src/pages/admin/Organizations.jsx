import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import { useToast } from "../../context/ToastContext";

const Organizations = () => {
  const [orgs, setOrgs] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchOrgs = async () => {
    try {
      const res = await API.get("/organizations");
      setOrgs(getArrayResponse(res.data, "organizations"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post("/organizations", { name });
      setName("");
      fetchOrgs();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add organization", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete organization?")) return;
    try {
      await API.delete(`/organizations/${id}`);
      fetchOrgs();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="page-heading text-2xl font-bold">Organization Management</h1>
      <form onSubmit={handleCreate} className="flex gap-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New Organization Name"
          className="border px-4 py-2 rounded-xl flex-1"
          required
        />
        <button type="submit" className="bg-blue-600 text-white font-bold px-6 py-2 rounded-xl">Add</button>
      </form>
      <div className="surface rounded-xl border divide-y">
        {orgs.map((o) => (
          <div key={o.id} className="p-4 flex justify-between items-center">
            <span className="font-semibold">{o.name}</span>
            <button onClick={() => handleDelete(o.id)} className="text-red-600 text-sm font-bold">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Organizations;
