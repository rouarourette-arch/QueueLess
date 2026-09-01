import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

import HomePage from "./pages/HomePage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

// Client Pages
import ClientDashboard from "./pages/client/ClientDashboard";
import JoinQueue from "./pages/client/JoinQueue";
import MyTickets from "./pages/client/MyTickets";
import TicketDetails from "./pages/client/TicketDetails";
import MyAppointments from "./pages/client/MyAppointments";
import Services from "./pages/client/Services";
import Reviews from "./pages/client/Reviews";

// Staff Pages
import StaffDashboard from "./pages/staff/StaffDashboard";
import QueueManagement from "./pages/staff/QueueManagement";
import TicketManagement from "./pages/staff/TicketManagement";
import AppointmentsManagement from "./pages/staff/AppointmentsManagement";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import Organizations from "./pages/admin/Organizations";
import Branches from "./pages/admin/Branches";
import ServicesManagement from "./pages/admin/ServicesManagement";
import UsersManagement from "./pages/admin/UsersManagement";
import PaymentsManagement from "./pages/admin/PaymentsManagement";

const App = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Dashboard />}>
              
              {/* Client Routes */}
              <Route element={<RoleRoute allowedRoles={["CLIENT"]} />}>
                <Route path="/client/dashboard" element={<ClientDashboard />} />
                <Route path="/client/join-queue" element={<JoinQueue />} />
                <Route path="/client/tickets" element={<MyTickets />} />
                <Route path="/client/tickets/:id" element={<TicketDetails />} />
                <Route path="/client/appointments" element={<MyAppointments />} />
                <Route path="/client/services" element={<Services />} />
                <Route path="/client/reviews" element={<Reviews />} />
              </Route>

              {/* Staff Routes */}
              <Route element={<RoleRoute allowedRoles={["STAFF"]} />}>
                <Route path="/staff/dashboard" element={<StaffDashboard />} />
                <Route path="/staff/queues" element={<QueueManagement />} />
                <Route path="/staff/tickets" element={<TicketManagement />} />
                <Route path="/staff/appointments" element={<AppointmentsManagement />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/organizations" element={<Organizations />} />
                <Route path="/admin/branches" element={<Branches />} />
                <Route path="/admin/services" element={<ServicesManagement />} />
                <Route path="/admin/users" element={<UsersManagement />} />
                <Route path="/admin/payments" element={<PaymentsManagement />} />
              </Route>

            </Route>
          </Route>
        </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;