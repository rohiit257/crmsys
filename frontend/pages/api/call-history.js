// pages/api/call-history.js
// Bridges HTTP GET → gRPC GetCallHistory RPC

const { getClient } = require("../../lib/grpcClient");

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { phone } = req.query;

  console.log(`[API] /api/call-history  →  phone="${phone || "ALL"}"`);

  const client = getClient();

  client.GetCallHistory({ phone: phone || "" }, (err, response) => {
    if (err) {
      console.error("[API] GetCallHistory gRPC error:", err.message);
      return res.status(500).json({ error: "gRPC server error: " + err.message });
    }

    console.log(`[API] GetCallHistory response: total=${response.total}`);
    res.status(200).json(response);
  });
}
