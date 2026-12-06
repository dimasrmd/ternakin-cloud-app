import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, ProtectedRoute } from "@/lib/auth";
import DashboardPage from "@/pages/DashboardPage";
import IncomingPage from "@/pages/IncomingPage";
import KandangPage from "@/pages/KandangPage";
import LoginPage from "@/pages/LoginPage";
import PakanPage from "@/pages/PakanPage";
import ReportsPage from "@/pages/ReportsPage";
import SignupPage from "@/pages/SignupPage";
import StaffPage from "@/pages/StaffPage";
import StoragePage from "@/pages/StoragePage";
import SuppliersPage from "@/pages/SuppliersPage";
import TeamProfilePage from "@/pages/TeamProfilePage";
import TernakPage from "@/pages/TernakPage";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/team" element={<TeamProfilePage />} />
        <Route
          path="/profil-anggota"
          element={<Navigate to="/team" replace />}
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/storage"
          element={
            <ProtectedRoute>
              <StoragePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/incoming"
          element={
            <ProtectedRoute>
              <IncomingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/ternak"
          element={
            <ProtectedRoute>
              <TernakPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/pakan"
          element={
            <ProtectedRoute>
              <PakanPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/kandang"
          element={
            <ProtectedRoute>
              <KandangPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute>
              <StaffPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <SuppliersPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}
