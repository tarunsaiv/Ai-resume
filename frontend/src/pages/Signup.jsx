import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api.js";

export default function Signup() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");

  async function handleSignup() {
    try {
      await registerUser(email, pwd);
      alert("Account created! You can now log in.");
      nav("/login");
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="auth-wrap fade-in">
      {/* LEFT HERO SECTION */}
      <section className="auth-left fade-in">
        <div>
          <h1 className="hero-title">Create Your Account</h1>
          <p className="hero-sub">Get personalized resume analysis instantly.</p>
        </div>
      </section>

      {/* RIGHT SIGNUP CARD */}
      <aside className="auth-right fade-in">
        <div className="login-card">
          <h2 className="login-title">Sign Up</h2>
          <p className="login-sub">Create your free account</p>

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

          <button className="btn primary full-btn" onClick={handleSignup}>
            Create Account
          </button>

          <div className="small-links">
            Already registered?{" "}
            <a className="link" href="/login">Login</a>
          </div>
        </div>
      </aside>
    </div>
  );
}
