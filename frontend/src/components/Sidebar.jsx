import { useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, History as HistoryIcon, User } from "lucide-react";

export default function Sidebar() {
  const nav = useNavigate();
  const loc = useLocation();

  const isActive = (path) => loc.pathname.includes(path);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span style={{
          fontWeight: 800,
          fontSize: "20px",
          display: "flex",
          gap: "8px",
          alignItems: "center"
        }}>
          <LayoutDashboard size={20} /> ARC
        </span>
      </div>

      <nav className="sidebar-nav">

        <button
          className={`nav-item ${isActive("/dashboard") ? "active" : ""}`}
          onClick={() => nav("/app/dashboard")}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </button>

        <button
          className={`nav-item ${isActive("/cover-letter") ? "active" : ""}`}
          onClick={() => nav("/app/cover-letter")}
        >
          <FileText size={18} />
          <span>Cover Letter</span>
        </button>

        <button
          className={`nav-item ${isActive("/history") ? "active" : ""}`}
          onClick={() => nav("/app/history")}
        >
          <HistoryIcon size={18} />
          <span>History</span>
        </button>

        <button
          className={`nav-item ${isActive("/profile") ? "active" : ""}`}
          onClick={() => nav("/app/profile")}
        >
          <User size={18} />
          <span>Profile</span>
        </button>
        
      </nav>
    </aside>
  );
}
