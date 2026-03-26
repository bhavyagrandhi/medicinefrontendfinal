import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/routes/ProtectedRoute";
import RoleRoute from "@/routes/RoleRoute";

import Login from "@/pages/Login";
import Register from "@/pages/Register"; // ✅ ADDED

import UserDashboard from "@/pages/user/UserDashboard";
import MedicinesPage from "@/pages/user/MedicinesPage";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminMedicinesPage from "@/pages/admin/AdminMedicinesPage";
import UsersPage from "@/pages/admin/UsersPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} /> {/* ✅ ADDED */}

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              
              {/* USER */}
              <Route element={<RoleRoute allowedRole="USER" />}>
                <Route path="/user/dashboard" element={<UserDashboard />} />
                <Route path="/user/medicines" element={<MedicinesPage />} />
              </Route>

              {/* ADMIN */}
              <Route element={<RoleRoute allowedRole="ADMIN" />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/medicines" element={<AdminMedicinesPage />} />
                <Route path="/admin/users" element={<UsersPage />} />
              </Route>

            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;