"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "admin", password: "admin123" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem(
        "crmUser",
        JSON.stringify({ username: data.username, token: data.token })
      );
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card auth-card">
        <h1>Call Centre CRM</h1>
        <p>Login to access the dashboard.</p>
        <form onSubmit={handleSubmit} className="stack">
          <input
            placeholder="Username"
            value={form.username}
            onChange={(event) =>
              setForm({ ...form, username: event.target.value })
            }
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
          />
          <button disabled={loading} type="submit">
            {loading ? "Logging in..." : "Login"}
          </button>
          {error ? <p className="error">{error}</p> : null}
        </form>
        <div className="hint">
          <p>Demo users:</p>
          <p>`admin / admin123`</p>
          <p>`agent / agent123`</p>
        </div>
      </section>
    </main>
  );
}
