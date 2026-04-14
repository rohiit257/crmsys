// pages/history.js — Call History Page
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";

export default function HistoryPage() {
  const router = useRouter();
  const [agent, setAgent] = useState("");
  const [phone, setPhone] = useState("");
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem("crm_token")) { router.replace("/"); return; }
    setAgent(sessionStorage.getItem("crm_agent") || "");
    const lastPhone = sessionStorage.getItem("crm_last_phone") || "";
    setPhone(lastPhone);
    // Auto-load all records on mount
    fetchHistory(lastPhone);
  }, []);

  async function fetchHistory(phoneFilter) {
    setLoading(true);
    try {
      const q = phoneFilter ? `?phone=${encodeURIComponent(phoneFilter)}` : "";
      const res = await fetch(`/api/call-history${q}`);
      const data = await res.json();
      setRecords(data.records || []);
      setTotal(data.total || 0);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
      setFetched(true);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    fetchHistory(phone.trim());
  }

  function handleClear() {
    setPhone("");
    fetchHistory("");
  }

  function logout() { sessionStorage.clear(); router.push("/"); }

  function outcomeBadge(outcome) {
    const map = {
      "Resolved":            "badge-resolved",
      "Callback Scheduled":  "badge-callback",
      "Escalated":           "badge-escalated",
      "Info Only":           "badge-info-only",
    };
    return map[outcome] || "badge-basic";
  }

  function formatTime(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString();
    } catch { return iso; }
  }

  return (
    <>
      <Head>
        <title>Call History — Call Centre CRM</title>
        <meta name="description" content="View all call logs recorded in the CRM" />
      </Head>

      <div className="page-wrapper">
        <Navbar agent={agent} onLogout={logout} />

        <div className="container">
          <div className="page-header">
            <h1>📊 Call History</h1>
            <p>Browse all recorded calls. Filter by phone number or view all.</p>
          </div>

          {/* Filter */}
          <div className="card" style={{ marginBottom: "1rem" }}>
            <form onSubmit={handleSearch}>
              <div className="search-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="hist-phone">Filter by Phone (optional)</label>
                  <input
                    id="hist-phone"
                    type="text"
                    placeholder="Leave empty to see all"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <button id="btn-filter" type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Loading…</> : "🔍 Filter"}
                </button>
                <button type="button" id="btn-clear-filter" className="btn btn-secondary" onClick={handleClear}>
                  Clear
                </button>
              </div>
            </form>

            <div className="flex-between" style={{ marginTop: ".25rem" }}>
              <span className="text-muted">
                {fetched ? `${total} record${total !== 1 ? "s" : ""} found` : ""}
              </span>
            </div>
          </div>

          {/* Records table */}
          <div className="card" id="history-table-card">
            {loading && (
              <div className="empty-state">
                <div className="icon"><span className="spinner" style={{ width: "2rem", height: "2rem", borderWidth: "3px" }} /></div>
              </div>
            )}

            {!loading && fetched && records.length === 0 && (
              <div className="empty-state">
                <div className="icon">📭</div>
                <p>No call records found.</p>
                <p className="text-muted" style={{ marginTop: ".25rem" }}>
                  Try adding a call log first.
                </p>
              </div>
            )}

            {!loading && records.length > 0 && (
              <div className="table-wrapper">
                <table id="history-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Phone</th>
                      <th>Agent</th>
                      <th>Duration</th>
                      <th>Outcome</th>
                      <th>Notes</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r, i) => (
                      <tr key={r.id}>
                        <td style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                        <td>{r.phone}</td>
                        <td>{r.agent}</td>
                        <td>{r.duration ? `${r.duration} min` : "—"}</td>
                        <td>
                          <span className={`badge ${outcomeBadge(r.outcome)}`}>{r.outcome}</span>
                        </td>
                        <td style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {r.notes || <span style={{ color: "var(--text-dim)" }}>—</span>}
                        </td>
                        <td style={{ color: "var(--text-muted)", fontSize: ".8rem", whiteSpace: "nowrap" }}>
                          {formatTime(r.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
