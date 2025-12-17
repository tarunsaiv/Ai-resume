import Sidebar from "./Sidebar";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
  const loc = useLocation();

  const titles = {
    "/app/dashboard": "Dashboard",
    "/app/cover-letter": "Cover Letter",
    "/app/history": "Analysis History",
    "/app/profile": "Profile",
  };

  const currentTitle =
    titles[loc.pathname] ??
    "Dashboard";

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="main-area">
        <Navbar title={currentTitle} />  {/* pass title */}

        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
