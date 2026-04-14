// components/Navbar.js — Shared navigation bar
import Link from "next/link";
import { useRouter } from "next/router";

export default function Navbar({ agent, onLogout }) {
  const router = useRouter();
  const active = router.pathname;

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
            <Link key={l.href} href={l.href} id={l.id}
              className={`nav-link ${active === l.href ? "active" : ""}`}>
              {l.label}
            </Link>
          ))}
        </div>
        {agent && (
          <span style={{ color: "var(--text-muted)", fontSize: ".8rem", marginLeft: ".5rem" }}>
            {agent}
          </span>
        )}
        <button id="btn-logout" className="btn-logout" onClick={onLogout}>Logout</button>
      </div>
    </nav>
  );
}
