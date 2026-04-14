"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const emptyCallForm = {
  agentName: "",
  notes: "",
  outcome: ""
};

const emptyTicketForm = {
  title: "",
  description: "",
  priority: "Medium"
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [phone, setPhone] = useState("9876543210");
  const [customer, setCustomer] = useState(null);
  const [callHistory, setCallHistory] = useState([]);
  const [callForm, setCallForm] = useState(emptyCallForm);
  const [ticketForm, setTicketForm] = useState(emptyTicketForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("crmUser");
    if (!savedUser) {
      router.push("/");
      return;
    }

    const parsedUser = JSON.parse(savedUser);
    setUser(parsedUser);
    setCallForm((current) => ({ ...current, agentName: parsedUser.username }));
  }, [router]);

  async function loadHistory(customerId) {
    const response = await fetch(`/api/call-history/${customerId}`);
    const data = await response.json();
    setCallHistory(data.callLogs || []);
  }

  async function searchCustomer(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Customer search failed");
      }

      setCustomer(data.customer);
      setMessage("Customer loaded successfully");
      await loadHistory(data.customer.id);
    } catch (err) {
      setCustomer(null);
      setCallHistory([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitCallLog(event) {
    event.preventDefault();
    if (!customer) return;

    setError("");
    setMessage("");

    const response = await fetch("/api/call-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: customer.id,
        ...callForm
      })
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      setError(data.message || "Failed to add call log");
      return;
    }

    setMessage(data.message);
    setCallForm((current) => ({
      ...emptyCallForm,
      agentName: current.agentName
    }));
    await loadHistory(customer.id);
  }

  async function submitTicket(event) {
    event.preventDefault();
    if (!customer) return;

    setError("");
    setMessage("");

    const response = await fetch("/api/ticket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: customer.id,
        ...ticketForm
      })
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      setError(data.message || "Failed to create ticket");
      return;
    }

    setMessage(data.message);
    setTicketForm(emptyTicketForm);
  }

  function logout() {
    localStorage.removeItem("crmUser");
    router.push("/");
  }

  return (
    <main className="page">
      <section className="dashboard-header">
        <div>
          <h1>CRM Dashboard</h1>
          <p>Logged in as {user?.username || "Agent"}</p>
        </div>
        <button onClick={logout} className="secondary-btn">
          Logout
        </button>
      </section>

      <section className="grid">
        <div className="card">
          <h2>Search Customer</h2>
          <form onSubmit={searchCustomer} className="stack">
            <input
              placeholder="Enter phone number"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
            <button disabled={loading} type="submit">
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
          {message ? <p className="success">{message}</p> : null}
          {error ? <p className="error">{error}</p> : null}
        </div>

        <div className="card">
          <h2>Customer Details</h2>
          {customer ? (
            <div className="details">
              <p><strong>Name:</strong> {customer.name}</p>
              <p><strong>Phone:</strong> {customer.phone}</p>
              <p><strong>Email:</strong> {customer.email}</p>
              <p><strong>Company:</strong> {customer.company}</p>
              <p><strong>ID:</strong> {customer.id}</p>
            </div>
          ) : (
            <p>No customer selected.</p>
          )}
        </div>

        <div className="card">
          <h2>Add Call Log</h2>
          <form onSubmit={submitCallLog} className="stack">
            <input
              placeholder="Agent name"
              value={callForm.agentName}
              onChange={(event) =>
                setCallForm({ ...callForm, agentName: event.target.value })
              }
            />
            <textarea
              placeholder="Call notes"
              value={callForm.notes}
              onChange={(event) =>
                setCallForm({ ...callForm, notes: event.target.value })
              }
            />
            <input
              placeholder="Outcome"
              value={callForm.outcome}
              onChange={(event) =>
                setCallForm({ ...callForm, outcome: event.target.value })
              }
            />
            <button disabled={!customer} type="submit">
              Save Call Log
            </button>
          </form>
        </div>

        <div className="card">
          <h2>Create Ticket</h2>
          <form onSubmit={submitTicket} className="stack">
            <input
              placeholder="Ticket title"
              value={ticketForm.title}
              onChange={(event) =>
                setTicketForm({ ...ticketForm, title: event.target.value })
              }
            />
            <textarea
              placeholder="Ticket description"
              value={ticketForm.description}
              onChange={(event) =>
                setTicketForm({
                  ...ticketForm,
                  description: event.target.value
                })
              }
            />
            <select
              value={ticketForm.priority}
              onChange={(event) =>
                setTicketForm({ ...ticketForm, priority: event.target.value })
              }
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <button disabled={!customer} type="submit">
              Create Ticket
            </button>
          </form>
        </div>

        <div className="card full-width">
          <h2>Call History</h2>
          {callHistory.length ? (
            <div className="history-list">
              {callHistory.map((item) => (
                <div key={item.id} className="history-item">
                  <p><strong>Agent:</strong> {item.agentName}</p>
                  <p><strong>Outcome:</strong> {item.outcome}</p>
                  <p><strong>Notes:</strong> {item.notes}</p>
                  <p><strong>Time:</strong> {new Date(item.createdAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          ) : (
            <p>No call history available.</p>
          )}
        </div>
      </section>
    </main>
  );
}
