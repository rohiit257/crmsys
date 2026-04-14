// pages/customer.js — Customer Search Page
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";

export default function CustomerPage() {
  const router = useRouter();
  const [agent, setAgent] = useState("");
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }

  useEffect(() => {
    if (!sessionStorage.getItem("crm_token")) { router.replace("/"); return; }
    setAgent(sessionStorage.getItem("crm_agent") || "");
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    setCustomer(null);
    setMessage(null);

    try {
      const res = await fetch(`/api/customer?phone=${encodeURIComponent(phone.trim())}`);
      const data = await res.json();
      if (data.found) {
        setCustomer(data.customer);
      } else {
        setMessage({ type: "error", text: data.message || "Customer not found." });
      }
    } catch {
      setMessage({ type: "error", text: "Server error. Is the gRPC server running?" });
    } finally {
      setLoading(false);
    }
  }

  function logout() { sessionStorage.clear(); router.push("/"); }

  function planBadge(plan) {
    const cls = { Gold: "badge-gold", Silver: "badge-silver", Basic: "badge-basic" };
    return cls[plan] || "badge-basic";
  }

  return (
    <>
      <Head>
        <title>Customer Search — Call Centre CRM</title>
        <meta name="description" content="Search for a customer by phone number" />
      </Head>

      <div className="page-wrapper">
        <Navbar agent={agent} onLogout={logout} />

        <div className="container">
          <div className="page-header">
            <h1>🔍 Customer Search</h1>
            <p>Look up a customer by their registered phone number.</p>
          </div>

          {/* Search form */}
          <div className="card">
            <div className="card-title">Search by Phone Number</div>
            <form onSubmit={handleSearch}>
              <div className="search-row">
                <div className="form-group">
                  <label htmlFor="phone-input">Phone Number</label>
                  <input
                    id="phone-input"
                    type="text"
                    placeholder="+919876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <button id="btn-search" type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Searching…</> : "Search"}
                </button>
              </div>
            </form>

            {message && (
              <div className={`alert alert-${message.type === "error" ? "error" : "info"}`}>
                {message.text}
              </div>
            )}
          </div>

          {/* Customer details */}
          {customer && (
            <div className="card mt-2" id="customer-details">
              <div className="flex-between mb-2">
                <div className="card-title" style={{ marginBottom: 0 }}>
                  👤 {customer.name}
                </div>
                <div style={{ display: "flex", gap: ".5rem" }}>
                  <span className={`badge ${planBadge(customer.plan)}`}>{customer.plan}</span>
                  <span className={`badge ${customer.status === "Active" ? "badge-active" : "badge-inactive"}`}>
                    {customer.status}
                  </span>
                </div>
              </div>

              <div className="info-grid">
                <div className="info-item">
                  <label>Customer ID</label>
                  <p id="cust-id">{customer.id}</p>
                </div>
                <div className="info-item">
                  <label>Phone</label>
                  <p id="cust-phone">{customer.phone}</p>
                </div>
                <div className="info-item">
                  <label>Email</label>
                  <p id="cust-email">{customer.email}</p>
                </div>
                <div className="info-item">
                  <label>Plan</label>
                  <p id="cust-plan">{customer.plan}</p>
                </div>
                <div className="info-item">
                  <label>Status</label>
                  <p id="cust-status">{customer.status}</p>
                </div>
                <div className="info-item">
                  <label>Member Since</label>
                  <p id="cust-joined">{customer.joined}</p>
                </div>
              </div>

              <hr className="divider" />

              <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap" }}>
                <button
                  id="btn-goto-calllog"
                  className="btn btn-secondary"
                  onClick={() => { sessionStorage.setItem("crm_last_phone", customer.phone); router.push("/call-log"); }}
                >
                  📋 Log a Call
                </button>
                <button
                  id="btn-goto-ticket"
                  className="btn btn-secondary"
                  onClick={() => { sessionStorage.setItem("crm_last_phone", customer.phone); router.push("/ticket"); }}
                >
                  🎫 Create Ticket
                </button>
                <button
                  id="btn-goto-history"
                  className="btn btn-secondary"
                  onClick={() => { sessionStorage.setItem("crm_last_phone", customer.phone); router.push("/history"); }}
                >
                  📊 Call History
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
