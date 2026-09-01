import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const Dashboard = () => {
  return (
    <div className="dashboard-shell flex min-h-[calc(100vh-4rem)]">
      <Sidebar />
      <main className="dashboard-main page-enter flex-1 p-5 sm:p-7 lg:p-10 mx-auto overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Dashboard;