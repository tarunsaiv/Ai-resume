import React, { useState } from "react";
import Panel from "../components/Panel.jsx";
import Badge from "../components/Badge.jsx";
import { analyzeResume, parseResumeFile } from "../api.js";
import { keywordGap, simBand } from "../utils/text.js";
import { SAMPLE_RESUME, SAMPLE_JD } from "../utils/sample.js";
import { generateImprovements } from "../api.js";
import html2pdf from "html2pdf.js";

export default function Dashboard() {
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [uploadInfo, setUploadInfo] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState("");
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  function loadSample() {
    setResumeText(SAMPLE_RESUME);
    setJobText(SAMPLE_JD);
    setResult(null);
    setErr("");
    setUploadInfo("Loaded demo sample.");
  }

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const ok = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"
    ];

    if (!ok.includes(file.type)) {
      setErr("Upload only PDF, DOCX, or TXT.");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setErr("File too large (>4MB).");
      return;
    }

    setErr("");
    setUploadInfo("Extracting text...");
    setResult(null);

    try {
      const token = localStorage.getItem("jwt_token");
      const out = await parseResumeFile(file, token);

      setResumeText(out.preview || "");
      setUploadInfo(`Loaded ${file.name} (${out.chars} chars)`);
    } catch (ex) {
      setErr(String(ex));
    }
  }

  function generatePDF() {
    if (!result) {
      alert("Run the analysis first.");
      return;
    }
    if (!aiSuggestions) {
      alert("Generate AI Suggestions first.");
      return;
    }

    const original = document.getElementById("pdf-report");
    const clone = original.cloneNode(true);
    clone.style.visibility = "visible";
    clone.style.position = "static";
    clone.style.width = "800px";

    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.left = "-9999px";
    iframe.style.top = "-9999px";

    document.body.appendChild(iframe);
    const iframeDoc = iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write("<html><body></body></html>");
    iframeDoc.close();

    iframeDoc.body.appendChild(clone);

    const opt = {
      margin: 10,
      filename: "resume_analysis_report.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
    };

    setTimeout(() => {
      html2pdf()
        .from(clone)
        .set(opt)
        .save()
        .then(() => {
          document.body.removeChild(iframe);
        });
    }, 300);
  }

  async function onAnalyze() {
    if (!resumeText.trim()) {
      setErr("Paste resume text or upload a file first.");
      return;
    }

    setLoading(true);
    setErr("");
    setResult(null);

    try {
      const token = localStorage.getItem("jwt_token");
      const out = await analyzeResume(
        { resume_text: resumeText, job_text: jobText },
        token
      );
      setResult(out);
    } catch (ex) {
      setErr(String(ex));
    } finally {
      setLoading(false);
    }
  }

  const sim = result?.similarity ?? null;
  const band = simBand(sim);
  const gaps = jobText ? keywordGap(resumeText, jobText).slice(0, 30) : [];

  const barWidth = sim != null ? `${Math.min(sim, 1) * 100}%` : "0%";
  const barClass =
    sim == null
      ? "match-medium"
      : sim >= 0.75
      ? "match-high"
      : sim >= 0.55
      ? "match-medium"
      : "match-low";

  return (
    <div className="fade-in">

      {/* HEADER */}
      <div className="dashboard-header fade-in">
        <h2 className="page-title">AI Resume Analyzer</h2>
        <div className="header-actions">
          <button className="btn subtle" onClick={loadSample}>Load Sample</button>
        </div>
      </div>

      {/* UPLOAD */}
      <Panel title="1) Upload resume file" subtitle="PDF / DOCX / TXT" right={<span className="help">Auto-extracts text</span>}>
        <input type="file" accept=".pdf,.docx,.txt" onChange={onFile} />
        {uploadInfo && <p className="help">{uploadInfo}</p>}
      </Panel>

      {/* RESUME */}
      <Panel title="2) Resume text" subtitle="Editable extracted content">
        <textarea
          rows={12}
          className="input"
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Paste resume text or upload a file..."
        />
      </Panel>

      {/* JOB DESCRIPTION */}
      <Panel title="3) Job description (optional)" subtitle="Improves match score & keyword analysis">
        <textarea
          rows={8}
          className="input"
          value={jobText}
          onChange={(e) => setJobText(e.target.value)}
        />

        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <button className="btn primary" onClick={onAnalyze} disabled={loading}>
            {loading ? <><span className="spinner" /> Analyzing…</> : "Analyze"}
          </button>

          {err && <span style={{ color: "var(--bad)" }}>{err}</span>}
        </div>
      </Panel>

      {/* RESULTS */}
      {result && (
        <div className="fade-in" style={{ animationDelay: "0.15s" }}>

          {/* MATCH SUMMARY */}
          <Panel
            title="Match summary"
            subtitle="Resume ↔ Job description alignment"
            right={<Badge tone={band.tone}>{band.label}</Badge>}
          >
            <div className="match-bar-container">
              <div className={`match-bar-fill ${barClass}`} style={{ width: barWidth }}></div>
            </div>

            <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
              {band.label === "High" && "Strong alignment — great job fit."}
              {band.label === "Medium" && "Moderate alignment — add missing skills."}
              {band.label === "Low" && "Weak alignment — resume needs improvement."}
            </p>

            <button className="btn subtle" style={{ marginTop: 12 }} onClick={() => setShowDetails(!showDetails)}>
              {showDetails ? "Hide similarity details" : "Show similarity details"}
            </button>

            {showDetails && (
              <div style={{ marginTop: 10 }}>
                <p>Cosine Similarity: <strong>{sim?.toFixed(3) ?? "N/A"}</strong></p>

                <button
                  className="btn subtle"
                  style={{ marginTop: 12 }}
                  onClick={() => setShowBreakdown(!showBreakdown)}
                >
                  {showBreakdown ? "Hide full similarity breakdown" : "Show full similarity breakdown"}
                </button>

                {showBreakdown && (
                  <div className="fade-in" style={{ marginTop: 16 }}>
                    <h4 style={{ marginBottom: 6 }}>Matched Phrases</h4>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {result?.matched_phrases?.length > 0 ? (
                        result.matched_phrases.map((m, i) => (
                          <span key={i} className="keyword-chip keyword-good">{m}</span>
                        ))
                      ) : (
                        <p className="help">No matched phrases found.</p>
                      )}
                    </div>

                    <h4 style={{ marginTop: 18, marginBottom: 6 }}>Missing / Unmatched Phrases</h4>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {result?.unmatched_phrases?.length > 0 ? (
                        result.unmatched_phrases.map((u, i) => (
                          <span key={i} className="keyword-chip keyword-bad">{u}</span>
                        ))
                      ) : (
                        <p className="help">No missing phrases.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Panel>

          {/* ATS SUGGESTIONS */}
          <Panel title="ATS Suggestions">
            <div className="ats-grid">
              <div className="ats-item"><div className="ats-item-title">Total ATS Score</div><strong>{result.ats.score}</strong></div>
              <div className="ats-item"><div className="ats-item-title">Detected Sections</div>{result.ats.headers_found.join(", ") || "None"}</div>
              <div className="ats-item"><div className="ats-item-title">Formatting Score</div>{result.ats.formatting_points}</div>
              <div className="ats-item"><div className="ats-item-title">Length Score</div>{result.ats.length_points}</div>
            </div>

            <hr className="sep" />

            <h4 style={{ marginBottom: 6 }}>Matched Keywords</h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {result.keywords
                .filter(k => resumeText.toLowerCase().includes(k.toLowerCase()))
                .map((k, i) => (
                  <span key={i} className="keyword-chip keyword-good">{k}</span>
                ))}
            </div>

            <h4 style={{ marginTop: 18, marginBottom: 6 }}>Missing Keywords</h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {gaps.map((k, i) => (
                <span key={i} className="keyword-chip keyword-bad">{k}</span>
              ))}
            </div>
          </Panel>

          {/* ✅ NEW GRAMMAR UI */}
          <Panel title="Grammar Suggestions">
            {!result.grammar || result.grammar.length === 0 ? (
              <p className="help">No grammar issues found.</p>
            ) : (
              <div className="grammar-list">
                {result.grammar.slice(0, 10).map((g, i) => (
                  <div key={i} className="grammar-item fade-in">
                    <div className="grammar-line">Line {g.line}</div>

                    <div className="grammar-original">
                      <span className="label">Original:</span> {g.original}
                    </div>

                    <div className="grammar-corrected">
                      <span className="label">Corrected:</span> {g.corrected}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <style>
              {`
                .grammar-list {
                  display: flex;
                  flex-direction: column;
                  gap: 14px;
                  margin-top: 12px;
                }
                .grammar-item {
                  padding: 14px 18px;
                  background: rgba(255,255,255,0.06);
                  border-radius: 10px;
                  border-left: 4px solid var(--accent);
                }
                .grammar-line {
                  font-weight: 700;
                  font-size: 14px;
                  color: var(--accent);
                  margin-bottom: 6px;
                }
                .grammar-original {
                  color: #ff6b6b;
                  margin-bottom: 4px;
                }
                .grammar-corrected {
                  color: #6bf57a;
                }
                .label {
                  font-weight: 600;
                  margin-right: 6px;
                }
              `}
            </style>
          </Panel>

          {/* AI IMPROVEMENTS */}
          <Panel title="AI Resume Improvement Suggestions">
            <button
              className="btn primary"
              disabled={loadingSuggestions}
              onClick={async () => {
                setLoadingSuggestions(true);
                const text = await generateImprovements(
                  resumeText,
                  jobText,
                  gaps,
                  result.grammar,
                  result.ats
                );
                setAiSuggestions(text);
                setLoadingSuggestions(false);
              }}
            >
              {loadingSuggestions ? <><span className="spinner" /> Generating…</> : "Generate AI Suggestions"}
            </button>

            {aiSuggestions && (
              <div className="fade-in" style={{ marginTop: 12, whiteSpace: "pre-wrap" }}>
                {aiSuggestions}
              </div>
            )}
          </Panel>

          {/* EXPORT */}
          <Panel title="Export Report">
            <button className="btn primary" onClick={generatePDF}>
              Download PDF Report
            </button>
          </Panel>

        </div>
      )}

      {/* HIDDEN PDF BLOCK */}
      <div
        id="pdf-report"
        style={{
          position: "absolute",
          top: "-9999px",
          left: "-9999px",
          width: "800px",
          background: "white",
          color: "black",
          padding: "20px",
          zIndex: -1,
        }}
      >
        {result && (
          <>
            <h1>AI Resume Analysis Report</h1>

            <h2>Similarity</h2>
            <p>{(result.similarity * 100).toFixed(1)}% match</p>

            <h2>ATS Summary</h2>
            <p>Total Score: {result.ats.score}</p>
            <p>Formatting Score: {result.ats.formatting_points}</p>
            <p>Length Score: {result.ats.length_points}</p>
            <p>Detected Sections: {result.ats.headers_found.join(", ")}</p>

            <h2>Matched Keywords</h2>
            <p>{result.keywords
              .filter(k => resumeText.toLowerCase().includes(k.toLowerCase()))
              .join(", ")}</p>

            <h2>Missing Keywords</h2>
            <p>{gaps.join(", ")}</p>

            <h2>Grammar Suggestions</h2>
            <ul>
              {result.grammar.slice(0, 10).map((g, i) => (
                <li key={i}>
                  Line {g.line}: {g.original} → {g.corrected}
                </li>
              ))}
            </ul>

            <h2>AI Improvement Suggestions</h2>
            <pre style={{ whiteSpace: "pre-wrap" }}>{aiSuggestions}</pre>
          </>
        )}
      </div>

    </div>
  );
}
