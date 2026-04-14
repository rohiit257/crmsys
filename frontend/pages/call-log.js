// pages/call-log.js — Add Call Log Page
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";

const OUTCOMES = ["Resolved", "Callback Scheduled", "Escalated", "Info Only"];

export default function CallLogPage() {
  const router = useRouter();
  const [agent, setAgent] = useState("");
  const [form, setForm] = useState({
    phone: "", duration: "", notes: "", outcome: "Resolved",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { type, text }

  useEffect(() => {
    if (!sessionStorage.getItem("crm_token")) { router.replace("/"); return; }
    const a = sessionStorage.getItem("crm_agent") || "";
    const lastPhone = sessionStorage.getItem("crm_last_phone") || "";
    setAgent(a);
    setForm((f) => ({ ...f, phone: lastPhone }));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/call-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, agent }),
      });
      const data = await res.json();

      if (data.success) {
        setResult({ type: "success", text: `✓ ${data.message}  (ID: ${data.id})` });
        setForm((f) => ({ ...f, duration: "", notes: "", outcome: "Resolved" }));
        sessionStorage.removeItem("crm_last_phone");
      } else {
        setResult({ type: "error", text: data.message || "Failed to add call log." });
      }
    } catch {
      setResult({ type: "error", text: "Server error. Is the gRPC server running?" });
    } finally {
      setLoading(false);
    }
  }

  function logout() { sessionStorage.clear(); router.push("/"); }

  return (
    <>
      <Head>
        <title>Add Call Log — Call Centre CRM</title>
        <meta name="description" content="Log a completed call in the CRM system" />
      </Head>

      <div className="page-wrapper">
        <Navbar agent={agent} onLogout={logout} />

        <div className="container">
          <div className="page-header">
            <h1>📋 Add Call Log</h1>
            <p>Record the details of a completed customer call.</p>
          </div>

          <div className="card" style={{ maxWidth: 580 }}>
            <div className="card-title">Call Details</div>

            <form id="calllog-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="cl-phone">Customer Phone *</label>
                <input
                  id="cl-phone"
                  type="text"
                  placeholder="+919876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="cl-agent">Agent</label>
                <input
                  id="cl-agent"
                  type="text"
                  value={agent}
                  readOnly
                  style={{ opacity: .6 }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="cl-duration">Call Duration (minutes)</label>
                <input
                  id="cl-duration"
                  type="number"
                  min="0"
                  placeholder="e.g. 5"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="cl-outcome">Outcome *</label>
                <select
                  id="cl-outcome"
                  value={form.outcome}
                  onChange={(e) => setForm({ ...form, outcome: e.target.value })}
                  required
                >
                  {OUTCOMES.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="cl-notes">Notes</label>
                <textarea
                  id="cl-notes"
                  placeholder="Describe the call summary, issues discussed, resolution, etc."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              {result && (
                <div className={`alert alert-${result.type === "success" ? "success" : "error"}`}>
                  {result.text}
                </div>
              )}

              <div style={{ display: "flex", gap: ".75rem", marginTop: "1rem" }}>
                <button id="btn-submit-calllog" type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Saving…</> : "💾 Save Call Log"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => router.push("/history")}>
                  View History
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
