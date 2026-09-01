import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import AnimatedNumber from "../../components/AnimatedNumber";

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
      <div className="page-enter flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Admin workspace</p><h1 className="page-heading mt-2 text-3xl font-extrabold">System Overview</h1><p className="page-subtitle">A clear view of the QueueLess service network.</p></div>
        <span className="status-badge status-live bg-emerald-100 text-emerald-800">System operational</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Users", val: stats.users, color: "text-blue-600" },
          { label: "Organizations", val: stats.orgs, color: "text-purple-600" },
          { label: "Branches", val: stats.branches, color: "text-emerald-600" },
          { label: "Services", val: stats.services, color: "text-amber-600" },
        ].map((item, i) => (
          <div key={i} className="surface metric-card stagger-item p-6 rounded-xl">
            <div className="flex items-start justify-between"><span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{item.label}</span><span className="text-xl opacity-70">{["◉", "▦", "⌖", "✦"][i]}</span></div>
            <p className={`text-4xl font-black mt-3 ${item.color}`}><AnimatedNumber value={item.val} /></p>
            <p className="mt-2 text-xs font-medium text-slate-500">Updated from live records</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
