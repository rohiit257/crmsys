// pages/index.js — Login Page
import { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.success) {
        // Store token and agent name in sessionStorage
        sessionStorage.setItem("crm_token", data.token);
        sessionStorage.setItem("crm_agent", data.agent);
        router.push("/dashboard");
      } else {
        setError(data.message || "Login failed.");
      }
    } catch (err) {
      setError("Could not reach server. Make sure the gRPC server is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Login — Call Centre CRM</title>
        <meta name="description" content="Sign in to the Call Centre CRM system" />
      </Head>

      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">
            📞 <span>CRM</span> Portal
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="e.g. agent1"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <button
              id="login-btn"
              type="submit"
              className="btn btn-primary btn-full mt-2"
              disabled={loading}
            >
              {loading ? <><span className="spinner" /> Signing In…</> : "Sign In →"}
            </button>
          </form>

          <hr className="divider" />
          <p className="text-muted" style={{ textAlign: "center", fontSize: ".8rem" }}>
            Demo credentials: <strong>agent1</strong> / <strong>pass123</strong>
          </p>
        </div>
      </div>
    </>
  );
}
