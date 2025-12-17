import { useEffect, useState } from "react";
import { getHistory } from "../api";

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const token = localStorage.getItem("jwt_token");
      const out = await getHistory(token);
      setItems(out);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="page-content"><h3>Loading history...</h3></div>;

  return (
    <div className="page-content">
      <h2>Analysis History</h2>

      {items.length === 0 && <p>No analysis found.</p>}

      {items.map((h, i) => (
        <div className="card" key={i}>
          <h3>Entry #{i + 1}</h3>
          <p><strong>Timestamp:</strong> {new Date(h.timestamp + "Z").toLocaleString()}</p>

          <p><strong>Similarity:</strong> {h.result?.similarity?.toFixed(3) ?? "N/A"}</p>

          <details>
            <summary>Resume Text</summary>
            <pre style={{ whiteSpace: "pre-wrap" }}>{h.resume}</pre>
          </details>

          {h.job_description && (
            <details>
              <summary>Job Description</summary>
              <pre style={{ whiteSpace: "pre-wrap" }}>{h.job_description}</pre>
            </details>
          )}
          {h.result?.parsed && (
            <details>
              <summary>Parsed Resume Sections</summary>

              <div style={{ paddingLeft: "12px", marginTop: "8px" }}>
                <p><strong>Summary:</strong></p>
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {h.result.parsed.summary || "—"}
                </pre>

                <p><strong>Skills:</strong></p>
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {h.result.parsed.skills || "—"}
                </pre>

                <p><strong>Experience:</strong></p>
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {h.result.parsed.experience || "—"}
                </pre>

                <p><strong>Education:</strong></p>
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {h.result.parsed.education || "—"}
                </pre>
              </div>
            </details>
          )}

        </div>
      ))}
    </div>
  );
}
