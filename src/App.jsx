import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import Receipts from "./pages/Receipts";
import Warranties from "./pages/Warranties";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Budget from "./pages/Budget";
import AIAssistant from "./pages/AIAssistant";
import { Toaster } from "react-hot-toast";

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{
        style: { background: "#16161f", color: "#e8e8f0", border: "1px solid #1e1e2e", fontFamily: "'DM Sans', sans-serif" },
      }} />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="receipts" element={<Receipts />} />
          <Route path="warranties" element={<Warranties />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="budget" element={<Budget />} />
          <Route path="ai" element={<AIAssistant />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </>
  );
}