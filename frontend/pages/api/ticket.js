// pages/api/ticket.js
// Bridges HTTP POST → gRPC CreateTicket RPC

const { getClient } = require("../../lib/grpcClient");

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { phone, subject, description, priority, agent } = req.body;

  if (!phone || !subject || !agent) {
    return res.status(400).json({ error: "phone, subject, and agent are required." });
  }

  console.log(`[API] /api/ticket  →  phone="${phone}"  subject="${subject}"`);

  const client = getClient();

  client.CreateTicket(
    { phone, subject, description: description || "", priority: priority || "Medium", agent },
    (err, response) => {
      if (err) {
        console.error("[API] CreateTicket gRPC error:", err.message);
        return res.status(500).json({ error: "gRPC server error: " + err.message });
      }

      console.log(`[API] CreateTicket response: success=${response.success}  ticket_id="${response.ticket_id}"`);
      res.status(200).json(response);
    }
  );
}
