const customers = [
  {
    id: "cust-1",
    name: "Aarav Sharma",
    phone: "9876543210",
    email: "aarav@example.com",
    company: "Bright Telecom"
  },
  {
    id: "cust-2",
    name: "Priya Mehta",
    phone: "9123456780",
    email: "priya@example.com",
    company: "Northwind Support"
  },
  {
    id: "cust-3",
    name: "Rohan Verma",
    phone: "9988776655",
    email: "rohan@example.com",
    company: "Sunrise Retail"
  }
];

const callLogs = [
  {
    id: "call-1",
    customerId: "cust-1",
    agentName: "Agent One",
    notes: "Asked about plan upgrade options.",
    outcome: "Follow-up needed",
    createdAt: new Date().toISOString()
  }
];

const tickets = [];

module.exports = {
  customers,
  callLogs,
  tickets
};
