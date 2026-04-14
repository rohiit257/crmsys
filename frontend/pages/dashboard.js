// pages/dashboard.js — Agent Dashboard
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function Dashboard() {
  const router = useRouter();
  const [agent, setAgent] = useState("");
  const [totalCalls, setTotalCalls] = useState(0);

  useEffect(() => {
    const token = sessionStorage.getItem("crm_token");
    if (!token) {
      router.replace("/");
      return;
    }
    setAgent(sessionStorage.getItem("crm_agent") || "Agent");

    // Load call count
    fetch("/api/call-history")
      .then((r) => r.json())
      .then((d) => setTotalCalls(d.total || 0))
      .catch(() => {});
  }, []);

  function logout() {
    sessionStorage.clear();
    router.push("/");
  }

  const quickActions = [
    { icon: "🔍", label: "Find Customer",  desc: "Search by phone number",  href: "/customer" },
    { icon: "📋", label: "Add Call Log",   desc: "Log a completed call",    href: "/call-log" },
    { icon: "🎫", label: "Create Ticket",  desc: "Open a support ticket",   href: "/ticket" },
    { icon: "📊", label: "Call History",   desc: "Browse all call records", href: "/history" },
  ];

  return (
    <>
      <Head>
        <title>Dashboard — Call Centre CRM</title>
        <meta name="description" content="Call Centre CRM agent dashboard" />
      </Head>

      <div className="page-wrapper">
        <Navbar agent={agent} onLogout={logout} active="dashboard" />

        <div className="container">
          <div className="page-header">
            <h1>👋 Welcome back, {agent}</h1>
            <p>Here's your workspace. Use the cards below to navigate.</p>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">3</div>
              <div className="stat-label">Customers</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" id="stat-calls">{totalCalls}</div>
              <div className="stat-label">Calls Logged</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">5</div>
              <div className="stat-label">gRPC Methods</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">50051</div>
              <div className="stat-label">gRPC Port</div>
            </div>
          </div>

          {/* Quick actions */}
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem", color: "var(--text-muted)" }}>
            Quick Actions
          </h2>
          <div className="quick-grid">
            {quickActions.map((a) => (
              <Link key={a.href} href={a.href} style={{ textDecoration: "none" }}>
                <div className="quick-card" id={`qc-${a.label.replace(/\s+/g,"-").toLowerCase()}`}>
                  <div className="qc-icon">{a.icon}</div>
                  <div className="qc-label">{a.label}</div>
                  <div className="qc-desc">{a.desc}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pre-loaded customers info */}
          <div className="card mt-3" style={{ marginBottom: "2rem" }}>
            <div className="card-title">📋 Pre-loaded Test Customers</div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Plan</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Ravi Kumar</td>
                    <td>+919876543210</td>
                    <td><span className="badge badge-gold">Gold</span></td>
                    <td><span className="badge badge-active">Active</span></td>
                  </tr>
                  <tr>
                    <td>Priya Sharma</td>
                    <td>+919123456789</td>
                    <td><span className="badge badge-silver">Silver</span></td>
                    <td><span className="badge badge-active">Active</span></td>
                  </tr>
                  <tr>
                    <td>John D'Souza</td>
                    <td>+919988776655</td>
                    <td><span className="badge badge-basic">Basic</span></td>
                    <td><span className="badge badge-inactive">Inactive</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Navbar({ agent, onLogout, active }) {
  const links = [
    { href: "/dashboard", label: "Dashboard", id: "nav-dashboard" },
    { href: "/customer",  label: "Customer",  id: "nav-customer" },
    { href: "/call-log",  label: "Call Log",  id: "nav-calllog" },
    { href: "/ticket",    label: "Ticket",    id: "nav-ticket" },
    { href: "/history",   label: "History",   id: "nav-history" },
  ];
  return (
    <nav className="navbar">
      <div className="brand">📞 <span>Call Centre</span> CRM</div>
      <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
        <div style={{ display: "flex", gap: ".25rem" }}>
          {links.map((l) => (
            <a key={l.href} href={l.href} id={l.id}>
              <span className={`nav-link ${active === l.label.toLowerCase() ? "active" : ""}`}>
                {l.label}
              </span>
            </a>
          ))}
        </div>
        <span style={{ color: "var(--text-muted)", fontSize: ".8rem", marginLeft: ".5rem" }}>{agent}</span>
        <button id="btn-logout" className="btn-logout" onClick={onLogout}>Logout</button>
      </div>
    </nav>
  );
}

export { Navbar };
