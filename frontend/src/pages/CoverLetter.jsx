import { useState } from "react";
import { generateCoverLetter } from "../api.js";

export default function CoverLetter() {
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [tone, setTone] = useState("formal");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function handleGenerate() {
    if (!resume.trim() || !jd.trim()) {
      setErr("Resume and Job Description are required.");
      return;
    }

    setErr("");
    setLoading(true);
    setResult("");

    try {
      const token = localStorage.getItem("jwt_token");
      const out = await generateCoverLetter(
        { resume_text: resume, job_text: jd, tone },
        token
      );
      setResult(out.cover_letter);
    } catch (e) {
      setErr(e.message);
    }

    setLoading(false);
  }

  return (
    <div className="page-content">

      <h2 className="page-title">AI Cover Letter Generator</h2>

      {/* RESUME INPUT */}
      <div className="card panel-card">
        <h3 className="panel-title">Resume Text</h3>
        <textarea
          className="input large-input"
          rows={10}
          placeholder="Paste your resume here..."
          value={resume}
          onChange={(e) => setResume(e.target.value)}
        />
      </div>

      {/* JOB DESCRIPTION INPUT */}
      <div className="card panel-card">
        <h3 className="panel-title">Job Description</h3>
        <textarea
          className="input large-input"
          rows={10}
          placeholder="Paste the job description here..."
          value={jd}
          onChange={(e) => setJd(e.target.value)}
        />
      </div>

      {/* OPTIONS + GENERATE BUTTON */}
      <div className="card panel-card">
        <h3 className="panel-title">Tone</h3>

        <div className="tone-row">
            <select
            className="tone-select"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            >
            <option value="formal">Formal</option>
            <option value="enthusiastic">Enthusiastic</option>
            <option value="concise">Concise</option>
            <option value="persuasive">Persuasive</option>
            </select>

            <button
            className="btn primary generate-btn"
            onClick={handleGenerate}
            disabled={loading}
            >
            {loading ? (
                <>
                <span className="spinner" /> Generating…
                </>
            ) : (
                "Generate Cover Letter"
            )}
            </button>
        </div>

        {err && <p className="error-text">{err}</p>}
        </div>

      {/* GENERATED OUTPUT */}
      {result && (
        <div className="card panel-card">
          <h3 className="panel-title">Generated Cover Letter</h3>
          <pre className="generated-text">{result}</pre>
        </div>
      )}
    </div>
  );
}
