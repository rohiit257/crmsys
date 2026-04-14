import { NextResponse } from "next/server";

const { createClient } = require("../../../lib/grpc/client");

export async function POST(request) {
  const body = await request.json();

  return new Promise((resolve) => {
    const client = createClient();
    client.CreateTicket(body, (error, response) => {
      if (error) {
        console.error("[API] CreateTicket RPC error", error);
        resolve(
          NextResponse.json(
            { success: false, message: "Unable to contact gRPC server" },
            { status: 500 }
          )
        );
        return;
      }

      console.log("[API] CreateTicket RPC response", response);
      resolve(
        NextResponse.json(response, {
          status: response.success ? 200 : 400
        })
      );
    });
  });
}
