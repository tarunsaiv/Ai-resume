import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../api.js";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");

  async function handleLogin() {
    try {
      const out = await loginUser(email, pwd);

      // Save JWT
      localStorage.setItem("jwt_token", out.access_token);

      // ⭐ Save email for Profile Page (IMPORTANT)
      localStorage.setItem("user_email", email);

      // Redirect to main app
      nav("/app", { replace: true });
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="auth-wrap fade-in">

      {/* LEFT SIDE — HERO + FEATURES */}
      <section className="auth-left fade-in">
        <div className="hero-container">
          <h1 className="hero-title">AI Resume Analyzer</h1>
          <p className="hero-sub">
            Tailor your resume to every job using intelligent, data-driven insights.
          </p>

          <div className="hero-features">
            <div className="feature-box">📄 Upload & auto-extract resume text</div>
            <div className="feature-box">🎯 AI-powered job match scoring</div>
            <div className="feature-box">🔍 Keyword & ATS optimization</div>
            <div className="feature-box">📝 Grammar & clarity improvement</div>
          </div>
        </div>
      </section>

      {/* RIGHT SIDE — LOGIN CARD */}
      <aside className="auth-right fade-in">
        <div className="login-card">
          <h2 className="login-title">Welcome back</h2>
          <p className="login-sub">Log in to your dashboard</p>

          <label className="label">Email</label>
          <input
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
          />

          {err && <p className="error-msg">{err}</p>}

          <button className="btn primary full-btn" onClick={handleLogin}>
            Login Now
          </button>

          <div className="small-links">
            Don’t have an account?{" "}
            <a className="link" href="/signup">Create one</a>
          </div>
        </div>
      </aside>
    </div>
  );
}
