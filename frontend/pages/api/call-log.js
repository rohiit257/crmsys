// pages/api/call-log.js
// Bridges HTTP POST → gRPC AddCallLog RPC

const { getClient } = require("../../lib/grpcClient");

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { phone, agent, duration, notes, outcome } = req.body;

  if (!phone || !agent || !outcome) {
    return res.status(400).json({ error: "phone, agent, and outcome are required." });
  }

  console.log(`[API] /api/call-log  →  phone="${phone}"  agent="${agent}"`);

  const client = getClient();

  client.AddCallLog({ phone, agent, duration: duration || "0", notes: notes || "", outcome }, (err, response) => {
    if (err) {
      console.error("[API] AddCallLog gRPC error:", err.message);
      return res.status(500).json({ error: "gRPC server error: " + err.message });
    }

    console.log(`[API] AddCallLog response: success=${response.success}  id="${response.id}"`);
    res.status(200).json(response);
  });
}
