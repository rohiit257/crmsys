// pages/api/customer.js
// Bridges HTTP GET → gRPC GetCustomer RPC

const { getClient } = require("../../lib/grpcClient");

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { phone } = req.query;

  if (!phone) {
    return res.status(400).json({ error: "phone query parameter is required." });
  }

  console.log(`[API] /api/customer  →  phone="${phone}"`);

  const client = getClient();

  client.GetCustomer({ phone }, (err, response) => {
    if (err) {
      console.error("[API] GetCustomer gRPC error:", err.message);
      return res.status(500).json({ error: "gRPC server error: " + err.message });
    }

    console.log(`[API] GetCustomer response: found=${response.found}`);
    res.status(200).json(response);
  });
}
