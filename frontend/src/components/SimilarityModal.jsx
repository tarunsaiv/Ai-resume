import React from "react";

export default function SimilarityModal({ result, onClose }) {

  // These match your backend data structure
  const sim = result?.similarity ?? 0;
  const matched = result?.matched_phrases ?? [];
  const unmatched = result?.unmatched_phrases ?? [];

  return (
    <div className="modal-overlay">
      <div className="modal-card fade-in">

        <h2 className="modal-title">Similarity Breakdown</h2>

        {/* SIMILARITY SCORE */}
        <p className="modal-score" style={{ marginBottom: 20 }}>
          Overall Alignment Score:{" "}
          <strong>{(sim * 100).toFixed(1)}%</strong>
        </p>

        {/* MATCHED PHRASES */}
        <h3 className="modal-section-title">Matched Phrases</h3>
        <div className="tag-container">
          {matched.length > 0 ? (
            matched.map((m, i) => (
              <span key={i} className="tag tag-green">{m}</span>
            ))
          ) : (
            <p className="help">No matched phrases found.</p>
          )}
        </div>

        {/* UNMATCHED PHRASES */}
        <h3 className="modal-section-title" style={{ marginTop: 25 }}>
          Missing / Unmatched Phrases
        </h3>
        <div className="tag-container">
          {unmatched.length > 0 ? (
            unmatched.map((u, i) => (
              <span key={i} className="tag tag-red">{u}</span>
            ))
          ) : (
            <p className="help">No missing phrases.</p>
          )}
        </div>

        {/* CLOSE BUTTON */}
        <div style={{ marginTop: 30, textAlign: "right" }}>
          <button className="btn secondary" onClick={onClose}>
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
