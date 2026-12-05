import { Navigate, Route, Routes } from "react-router-dom";
import DashboardPage from "@/pages/DashboardPage";
import IncomingPage from "@/pages/IncomingPage";
import KandangPage from "@/pages/KandangPage";
import LoginPage from "@/pages/LoginPage";
import PakanPage from "@/pages/PakanPage";
import SignupPage from "@/pages/SignupPage";
import TernakPage from "@/pages/TernakPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/inventory/incoming" element={<IncomingPage />} />
      <Route path="/inventory/ternak" element={<TernakPage />} />
      <Route path="/inventory/pakan" element={<PakanPage />} />
      <Route path="/inventory/kandang" element={<KandangPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
