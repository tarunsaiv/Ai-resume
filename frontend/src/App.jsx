import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router-dom";

import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import CoverLetter from "./pages/CoverLetter";
import History from "./pages/History";
import Layout from "./components/Layout";
import Profile from "./pages/profile";  // ✅ Correct lowercase import
import Help from "./pages/Help";


function RequireAuth({ children }) {
  const token = localStorage.getItem("jwt_token");
  const location = useLocation();

  if (!token) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* PROTECTED ROUTES */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="cover-letter" element={<CoverLetter />} />
          <Route path="history" element={<History />} />
          <Route path="profile" element={<Profile />} />  {/* ✅ Fixed */}
          <Route path="help" element={<Help />} />

        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
