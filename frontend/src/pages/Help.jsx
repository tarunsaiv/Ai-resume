import React from "react";

export default function Help() {
  return (
    <div className="fade-in" style={{ maxWidth: "900px", margin: "0 auto" }}>
      <h2 className="page-title">Help & Support</h2>

      {/* MAIN HELP CARD */}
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
        {/* INTRO */}
        <section>
          <h3>Welcome to ARC Help Center</h3>
          <p style={{ color: "var(--text-muted)", marginTop: "6px" }}>
            Here you’ll find guides, explanations, and FAQs to help you use the platform effectively.
          </p>
        </section>

        {/* HOW TO USE */}
        <section>
          <h3>How to Use the AI Resume Analyzer</h3>
          <ul className="list">
            <li>Upload your resume (PDF, DOCX, or TXT) — we auto-extract text.</li>
            <li>Paste a job description for improved scoring.</li>
            <li>Review similarity score, ATS breakdown, and improvement suggestions.</li>
            <li>Download the full PDF report if needed.</li>
          </ul>
        </section>

        {/* SIMILARITY */}
        <section>
          <h3>How Similarity Scoring Works</h3>
          <p style={{ color: "var(--text-muted)" }}>
            ARC uses a transformer-based embedding model to compute cosine similarity between your resume
            and the job description. Higher similarity means stronger alignment.
          </p>
        </section>

        {/* ATS */}
        <section>
          <h3>Understanding ATS Scoring</h3>
          <p style={{ color: "var(--text-muted)" }}>
            The ATS system evaluates structure, detected keywords, formatting, and section completeness to
            simulate how Applicant Tracking Systems filter resumes.
          </p>
        </section>

        {/* FAQ */}
        <section>
          <h3>Frequently Asked Questions</h3>
          <ul className="list">
            <li><strong>Does ARC store my resume?</strong> Only in your history, accessible to you alone.</li>
            <li><strong>Is my data secure?</strong> Yes. All requests are authenticated and processed securely.</li>
            <li><strong>Why is similarity low?</strong> Add missing keywords and restructure sentences for better match.</li>
            <li><strong>Can I delete my history?</strong> (Coming soon)</li>
          </ul>
        </section>

        {/* SUPPORT */}
        <section>
          <h3>Contact Support</h3>
          <p style={{ color: "var(--text-muted)" }}>
            For help or feedback, email our support team:
          </p>
          <p><strong>support@arc-ai.com</strong></p>
        </section>
      </div>

      {/* Extra spacing */}
      <div style={{ height: "40px" }}></div>
    </div>
  );
}
