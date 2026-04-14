/**
 * ============================================================
 *  Call Centre CRM — gRPC Server
 *  Runs on port 50051
 * ============================================================
 */

"use strict";

const grpc       = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path       = require("path");
const { v4: uuidv4 } = require("uuid");

// ─── Load Proto ──────────────────────────────────────────────────────────────

const PROTO_PATH = path.join(__dirname, "..", "proto", "crm.proto");

const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs:    String,
  enums:    String,
  defaults: true,
  oneofs:   true,
});

const crmProto = grpc.loadPackageDefinition(packageDef).crm;

// ─── In-Memory Store ─────────────────────────────────────────────────────────

const store = {
  // Pre-loaded agents (for login)
  agents: [
    { username: "agent1", password: "pass123", name: "Alice Johnson" },
    { username: "agent2", password: "pass456", name: "Bob Smith" },
    { username: "admin",  password: "admin",   name: "Admin User" },
  ],

  // Active sessions  token → agent name
  sessions: new Map(),

  // Pre-loaded customers
  customers: [
    {
      id:     "CUST-001",
      name:   "Ravi Kumar",
      phone:  "+919876543210",
      email:  "ravi.kumar@email.com",
      plan:   "Gold",
      status: "Active",
      joined: "2022-03-15",
    },
    {
      id:     "CUST-002",
      name:   "Priya Sharma",
      phone:  "+919123456789",
      email:  "priya.sharma@email.com",
      plan:   "Silver",
      status: "Active",
      joined: "2023-07-01",
    },
    {
      id:     "CUST-003",
      name:   "John D'Souza",
      phone:  "+919988776655",
      email:  "john.dsouza@email.com",
      plan:   "Basic",
      status: "Inactive",
      joined: "2021-11-20",
    },
  ],

  // Call logs
  callLogs: [],

  // Tickets
  tickets: [],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function findCustomerByPhone(phone) {
  return store.customers.find((c) => c.phone === phone) || null;
}

function timestamp() {
  return new Date().toISOString();
}

// ─── RPC Implementations ─────────────────────────────────────────────────────

/**
 * Login — validates credentials and returns a session token
 */
function Login(call, callback) {
  const { username, password } = call.request;
  console.log(`\n[RPC] Login  →  username="${username}"`);

  const agent = store.agents.find(
    (a) => a.username === username && a.password === password
  );

  if (!agent) {
    console.log(`  ✗ Invalid credentials for "${username}"`);
    return callback(null, {
      success: false,
      token:   "",
      message: "Invalid username or password.",
      agent:   "",
    });
  }

  const token = uuidv4();
  store.sessions.set(token, agent.name);
  console.log(`  ✓ Logged in as "${agent.name}"  token=${token}`);

  callback(null, {
    success: true,
    token,
    message: "Login successful.",
    agent:   agent.name,
  });
}

/**
 * GetCustomer — looks up a customer by phone number
 */
function GetCustomer(call, callback) {
  const { phone } = call.request;
  console.log(`\n[RPC] GetCustomer  →  phone="${phone}"`);

  const customer = findCustomerByPhone(phone);
  if (!customer) {
    console.log(`  ✗ Customer not found for phone="${phone}"`);
    return callback(null, {
      found:    false,
      customer: null,
      message:  "Customer not found.",
    });
  }

  console.log(`  ✓ Found customer "${customer.name}" (${customer.id})`);
  callback(null, {
    found:    true,
    customer,
    message:  "Customer retrieved successfully.",
  });
}

/**
 * AddCallLog — records a call against a customer's phone
 */
function AddCallLog(call, callback) {
  const { phone, agent, duration, notes, outcome } = call.request;
  console.log(`\n[RPC] AddCallLog  →  phone="${phone}"  agent="${agent}"  outcome="${outcome}"`);

  const customer = findCustomerByPhone(phone);
  if (!customer) {
    console.log(`  ✗ Customer not found for phone="${phone}"`);
    return callback(null, {
      success: false,
      id:      "",
      message: "Customer not found — cannot log call.",
    });
  }

  const log = {
    id:        uuidv4(),
    phone,
    agent,
    duration,
    notes,
    outcome,
    timestamp: timestamp(),
  };
  store.callLogs.push(log);

  console.log(`  ✓ Call log saved  id="${log.id}"`);
  callback(null, {
    success: true,
    id:      log.id,
    message: "Call log added successfully.",
  });
}

/**
 * CreateTicket — opens a support ticket for a customer
 */
function CreateTicket(call, callback) {
  const { phone, subject, description, priority, agent } = call.request;
  console.log(`\n[RPC] CreateTicket  →  phone="${phone}"  priority="${priority}"`);

  const customer = findCustomerByPhone(phone);
  if (!customer) {
    console.log(`  ✗ Customer not found for phone="${phone}"`);
    return callback(null, {
      success:   false,
      ticket_id: "",
      message:   "Customer not found — cannot create ticket.",
    });
  }

  const ticket = {
    id:          `TKT-${String(store.tickets.length + 1).padStart(4, "0")}`,
    phone,
    subject,
    description,
    priority,
    agent,
    status:      "Open",
    created_at:  timestamp(),
  };
  store.tickets.push(ticket);

  console.log(`  ✓ Ticket created  id="${ticket.id}"`);
  callback(null, {
    success:   true,
    ticket_id: ticket.id,
    message:   `Ticket ${ticket.id} created successfully.`,
  });
}

/**
 * GetCallHistory — retrieves all call logs for a phone number
 */
function GetCallHistory(call, callback) {
  const { phone } = call.request;
  console.log(`\n[RPC] GetCallHistory  →  phone="${phone}"`);

  const records = phone
    ? store.callLogs.filter((l) => l.phone === phone)
    : [...store.callLogs];

  console.log(`  ✓ Returning ${records.length} record(s)`);
  callback(null, {
    records,
    total: records.length,
  });
}

// ─── Server Bootstrap ─────────────────────────────────────────────────────────

function main() {
  const server = new grpc.Server();

  server.addService(crmProto.CRMService.service, {
    Login,
    GetCustomer,
    AddCallLog,
    CreateTicket,
    GetCallHistory,
  });

  const ADDRESS = "0.0.0.0:50051";

  server.bindAsync(ADDRESS, grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error("Failed to bind gRPC server:", err);
      process.exit(1);
    }
    console.log("╔══════════════════════════════════════════════╗");
    console.log("║   Call Centre CRM — gRPC Server              ║");
    console.log(`║   Listening on ${ADDRESS}              ║`);
    console.log("╚══════════════════════════════════════════════╝");
    console.log("\nPre-loaded customers:");
    store.customers.forEach((c) =>
      console.log(`  • ${c.name}  |  ${c.phone}  |  ${c.plan}`)
    );
    console.log("\nWaiting for RPC calls...\n");
  });
}

main();
