import React, { useEffect, useState } from "react";
import { getHistory } from "../api";
import { Edit2 } from "lucide-react";

export default function Profile() {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Editable username
  const [name, setName] = useState(localStorage.getItem("display_name") || "");
  const [editingName, setEditingName] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem("jwt_token");
      if (token) {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUserId(payload.sub || "Unknown");
        setEmail(localStorage.getItem("user_email") || "user@example.com");
      }
    } catch {}

    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const token = localStorage.getItem("jwt_token");
      const out = await getHistory(token);
      setHistory(out || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  // =====================
  // ▣ USAGE STATISTICS
  // =====================
  const total = history.length;
  const now = Date.now();

  const last7 = history.filter(
    (h) => now - new Date(h.timestamp).getTime() <= 7 * 24 * 60 * 60 * 1000
  ).length;

  const last30 = history.filter(
    (h) => now - new Date(h.timestamp).getTime() <= 30 * 24 * 60 * 60 * 1000
  ).length;

  const lastAnalysis =
    history.length > 0
      ? new Date(history[0].timestamp + "Z").toLocaleString()
      : "No analyses yet";

  const avatar = (name || email || "U").charAt(0).toUpperCase();

  function saveName() {
    if (name.trim() === "") return;
    localStorage.setItem("display_name", name.trim());
    setEditingName(false);
  }

  return (
    <div className="fade-in" style={{ maxWidth: "880px", margin: "0 auto" }}>
      <h2 className="page-title">Profile</h2>

      {/* MAIN CARD */}
      <div
        className="panel-card"
        style={{
          padding: "35px",
          borderRadius: "18px",
          display: "flex",
          flexDirection: "column",
          gap: "35px",
        }}
      >
        {/* =====================
            ▣ TOP USER SECTION
        ===================== */}
        <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
          {/* Avatar */}
          <div
            style={{
              width: 90,
              height: 90,
              borderRadius: "50%",
              background: "conic-gradient(from 180deg, #4f8bff, #00f5d4, #4f8bff)",
              padding: "2px",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background: "var(--bg-dark-2)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: 36,
                fontWeight: 700,
                color: "white",
              }}
            >
              {avatar}
            </div>
          </div>

          {/* USER TEXT */}
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {editingName ? (
                <>
                  <input
                    className="input"
                    style={{ width: "240px" }}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter name"
                  />
                  <button className="btn small primary" onClick={saveName}>
                    Save
                  </button>
                </>
              ) : (
                <>
                  <h2 style={{ margin: 0 }}>
                    {name || "Add your name"}
                  </h2>
                  <button
                    className="icon-btn"
                    onClick={() => setEditingName(true)}
                    title="Edit Name"
                  >
                    <Edit2 size={16} />
                  </button>
                </>
              )}
            </div>

            <p
              style={{
                marginTop: "4px",
                fontSize: "15px",
                color: "var(--text-muted)",
              }}
            >
              {email}
            </p>
          </div>
        </div>

        {/* =====================
            ▣ ACCOUNT INFO
        ===================== */}
        <div>
          <h3 style={{ marginBottom: 10 }}>Account Information</h3>

          <div style={{ lineHeight: "1.8" }}>
            <p>
              <strong>User ID:</strong> {userId}
            </p>
            <p>
              <strong>Last Analysis:</strong> {lastAnalysis}
            </p>
          </div>
        </div>

        {/* =====================
            ▣ USAGE ANALYTICS — STAT CARDS
        ===================== */}
        <div>
          <h3 style={{ marginBottom: 18 }}>Usage Analytics</h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "18px",
            }}
          >
            {/* TOTAL */}
            <div className="stat-card">
              <h2>{total}</h2>
              <p>Total Analyses</p>
            </div>

            {/* LAST 7 DAYS */}
            <div className="stat-card">
              <h2>{last7}</h2>
              <p>Last 7 Days</p>
            </div>

            {/* LAST 30 DAYS */}
            <div className="stat-card">
              <h2>{last30}</h2>
              <p>Last 30 Days</p>
            </div>
          </div>
        </div>
      </div>

      {/* STAT CARD STYLES */}
      <style>
        {`
          .stat-card {
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.09);
            border-radius: 12px;
            padding: 18px 20px;
            text-align: left;
            box-shadow: 0 0 20px rgba(0,255,200,0.05);
            transition: transform 0.15s ease, box-shadow 0.2s ease;
          }
          .stat-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 0 25px rgba(0,255,200,0.12);
          }
          .stat-card h2 {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
            color: white;
          }
          .stat-card p {
            margin: 3px 0 0 0;
            font-size: 14px;
            color: var(--text-muted);
          }
        `}
      </style>
    </div>
  );
}
