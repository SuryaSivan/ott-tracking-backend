import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Billing from "./pages/Billing";

export default function App() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  return (
    <Routes>
      {/* LOGIN */}
      <Route path="/" element={<Login />} />

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          token && role === "ADMIN"
            ? <Admin />
            : <Navigate to="/" />
        }
      />

      {/* BILLING */}
      <Route
        path="/billing"
        element={
          token && role === "BILLING"
            ? <Billing />
            : <Navigate to="/" />
        }
      />

      {/* ATTENDER */}
      <Route
        path="/scan"
        element={
          token ? <div style={{ padding: 40 }}>Scan Page</div> : <Navigate to="/" />
        }
      />

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}