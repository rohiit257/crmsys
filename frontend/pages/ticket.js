// pages/ticket.js — Create Ticket Page
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";

const PRIORITIES = ["Low", "Medium", "High", "Critical"];

export default function TicketPage() {
  const router = useRouter();
  const [agent, setAgent] = useState("");
  const [form, setForm] = useState({
    phone: "", subject: "", description: "", priority: "Medium",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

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
      const res = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, agent }),
      });
      const data = await res.json();

      if (data.success) {
        setResult({ type: "success", text: `✓ ${data.message}` });
        setForm((f) => ({ ...f, subject: "", description: "", priority: "Medium" }));
        sessionStorage.removeItem("crm_last_phone");
      } else {
        setResult({ type: "error", text: data.message || "Failed to create ticket." });
      }
    } catch {
      setResult({ type: "error", text: "Server error. Is the gRPC server running?" });
    } finally {
      setLoading(false);
    }
  }

  function logout() { sessionStorage.clear(); router.push("/"); }

  const priorityColors = { Low: "badge-low", Medium: "badge-medium", High: "badge-high", Critical: "badge-high" };

  return (
    <>
      <Head>
        <title>Create Ticket — Call Centre CRM</title>
        <meta name="description" content="Create a customer support ticket in the CRM" />
      </Head>

      <div className="page-wrapper">
        <Navbar agent={agent} onLogout={logout} />

        <div className="container">
          <div className="page-header">
            <h1>🎫 Create Support Ticket</h1>
            <p>Open a new support ticket for a customer issue.</p>
          </div>

          <div className="card" style={{ maxWidth: 580 }}>
            <div className="card-title">Ticket Information</div>

            <form id="ticket-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="tk-phone">Customer Phone *</label>
                <input
                  id="tk-phone"
                  type="text"
                  placeholder="+919876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tk-agent">Assigned Agent</label>
                <input
                  id="tk-agent"
                  type="text"
                  value={agent}
                  readOnly
                  style={{ opacity: .6 }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="tk-subject">Subject *</label>
                <input
                  id="tk-subject"
                  type="text"
                  placeholder="e.g. Billing issue, Network outage…"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tk-priority">Priority</label>
                <select
                  id="tk-priority"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="tk-desc">Description</label>
                <textarea
                  id="tk-desc"
                  placeholder="Provide a detailed description of the customer's issue."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {result && (
                <div className={`alert alert-${result.type === "success" ? "success" : "error"}`}>
                  {result.text}
                </div>
              )}

              <div style={{ display: "flex", gap: ".75rem", marginTop: "1rem" }}>
                <button id="btn-submit-ticket" type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Creating…</> : "🎫 Create Ticket"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => router.push("/customer")}>
                  Find Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
