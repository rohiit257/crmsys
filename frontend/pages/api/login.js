// pages/api/login.js
// Bridges HTTP POST → gRPC Login RPC

const { getClient } = require("../../lib/grpcClient");

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  console.log(`[API] /api/login  →  username="${username}"`);

  const client = getClient();

  client.Login({ username, password }, (err, response) => {
    if (err) {
      console.error("[API] Login gRPC error:", err.message);
      return res.status(500).json({ error: "gRPC server error: " + err.message });
    }

    console.log(`[API] Login response: success=${response.success}`);
    res.status(200).json(response);
  });
}
