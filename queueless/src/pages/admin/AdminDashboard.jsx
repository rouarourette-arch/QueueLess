import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    orgs: 0,
    branches: 0,
    services: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/users"),
      API.get("/organizations"),
      API.get("/branches"),
      API.get("/services"),
    ]).then(([uRes, oRes, bRes, sRes]) => {
      setStats({
        users: getArrayResponse(uRes.data, "users").length,
        orgs: getArrayResponse(oRes.data, "organizations").length,
        branches: getArrayResponse(bRes.data, "branches").length,
        services: getArrayResponse(sRes.data, "services").length,
      });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">System Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Users", val: stats.users, color: "text-blue-600" },
          { label: "Organizations", val: stats.orgs, color: "text-purple-600" },
          { label: "Branches", val: stats.branches, color: "text-emerald-600" },
          { label: "Services", val: stats.services, color: "text-amber-600" },
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{item.label}</span>
            <p className={`text-4xl font-black mt-2 ${item.color}`}>{item.val}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
