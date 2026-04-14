# 📞 Call Centre CRM — gRPC + Next.js

A full-stack Call Centre CRM demonstrating gRPC client-server architecture with a Next.js frontend.

---

## 🏗️ Architecture

```
[Browser]
   │  HTTP
   ▼
[Next.js Frontend  :3000]
   │  pages/ ← UI React pages
   │  pages/api/ ← gRPC bridge routes
   │  gRPC call
   ▼
[Node.js gRPC Server  :50051]
   │
   └── In-Memory Store (customers, call logs, tickets)
```

---

## 📁 Project Structure

```
crm/
├── proto/
│   └── crm.proto          ← Shared proto definition
├── server/
│   ├── package.json
│   └── server.js          ← gRPC server
└── frontend/
    ├── package.json
    ├── next.config.js
    ├── proto/
    │   └── crm.proto      ← Copy of shared proto
    ├── lib/
    │   └── grpcClient.js  ← gRPC client singleton
    ├── components/
    │   └── Navbar.js
    ├── pages/
    │   ├── index.js       ← Login
    │   ├── dashboard.js   ← Dashboard
    │   ├── customer.js    ← Customer Search
    │   ├── call-log.js    ← Add Call Log
    │   ├── ticket.js      ← Create Ticket
    │   ├── history.js     ← Call History
    │   └── api/
    │       ├── login.js
    │       ├── customer.js
    │       ├── call-log.js
    │       ├── ticket.js
    │       └── call-history.js
    └── styles/
        └── globals.css
```

---

## 🚀 How to Run

### Step 1 — Start the gRPC Server

```bash
cd server
node server.js
```

You should see:
```
╔══════════════════════════════════════════════╗
║   Call Centre CRM — gRPC Server              ║
║   Listening on 0.0.0.0:50051              ║
╚══════════════════════════════════════════════╝
```

### Step 2 — Start the Next.js Frontend

Open a **new terminal**:

```bash
cd frontend
npm run dev
```

Visit **http://localhost:3000**

---

## 🔑 Demo Credentials

| Username | Password | Name         |
|----------|----------|--------------|
| agent1   | pass123  | Alice Johnson|
| agent2   | pass456  | Bob Smith    |
| admin    | admin    | Admin User   |

---

## 📋 Pre-loaded Customers

| Name          | Phone          | Plan   | Status   |
|---------------|----------------|--------|----------|
| Ravi Kumar    | +919876543210  | Gold   | Active   |
| Priya Sharma  | +919123456789  | Silver | Active   |
| John D'Souza  | +919988776655  | Basic  | Inactive |

---

## 🔌 gRPC Services (crm.proto)

| RPC             | Request             | Response             | Description                    |
|-----------------|---------------------|----------------------|--------------------------------|
| `Login`         | `LoginRequest`      | `LoginResponse`      | Authenticate an agent          |
| `GetCustomer`   | `PhoneRequest`      | `CustomerResponse`   | Look up customer by phone      |
| `AddCallLog`    | `CallLogRequest`    | `CallLogResponse`    | Record a completed call        |
| `CreateTicket`  | `TicketRequest`     | `TicketResponse`     | Open a support ticket          |
| `GetCallHistory`| `PhoneRequest`      | `CallHistoryResponse`| Retrieve call history          |

---

## 🌐 Frontend Pages

| Route        | Description                        |
|--------------|------------------------------------|
| `/`          | Login page                         |
| `/dashboard` | Agent dashboard with stats         |
| `/customer`  | Search customer by phone           |
| `/call-log`  | Add call log form                  |
| `/ticket`    | Create support ticket form         |
| `/history`   | Call history table with filtering  |

---

## 🎓 Viva Talking Points

1. **What is gRPC?** — Google's Remote Procedure Call framework using Protocol Buffers as the serialization format. Fast, typed, language-agnostic.

2. **Why proto files?** — `.proto` defines the service contract. Both client and server use the same proto to ensure type safety.

3. **How does Next.js connect to gRPC?** — Next.js API routes (`pages/api/*`) act as a bridge: they receive HTTP from the browser, call gRPC server, and return JSON.

4. **Why not call gRPC from the browser directly?** — gRPC-web is needed for browsers. It's simpler to proxy through Next.js API routes.

5. **In-memory store** — No database. Data lives in JavaScript objects/arrays in `server.js`. Resets on server restart.
