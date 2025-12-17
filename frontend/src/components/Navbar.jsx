import { useNavigate } from "react-router-dom";
import { Bell, LogOut, HelpCircle } from "lucide-react";

export default function Navbar() {
  const nav = useNavigate();

  function logout() {
    localStorage.removeItem("jwt_token");
    nav("/login");
  }

  return (
    <header
      className="topbar"
      style={{
        minHeight: "60px",            // Stable, consistent height
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingRight: "16px",
        paddingLeft: "16px",
      }}
    >

      {/* LEFT SPACER (prevents title shifting) */}
      <div style={{ width: "200px" }}></div>

      {/* RIGHT ACTION ICONS */}
      <div className="topbar-actions" style={{ display: "flex", gap: "12px" }}>
        
        {/* HELP BUTTON */}
        <button 
          className="icon-btn"
          onClick={() => nav("/app/help")}
          title="Help"
        >
          <HelpCircle size={18} />
        </button>

        {/* NOTIFICATION (future use) */}
        <button className="icon-btn" title="Notifications">
          <Bell size={18} />
        </button>

        {/* LOGOUT */}
        <button className="icon-btn" onClick={logout} title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
