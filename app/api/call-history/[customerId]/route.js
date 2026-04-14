import { NextResponse } from "next/server";

const { createClient } = require("../../../../lib/grpc/client");

export async function GET(request, { params }) {
  return new Promise((resolve) => {
    const client = createClient();
    client.GetCallHistory({ customerId: params.customerId }, (error, response) => {
      if (error) {
        console.error("[API] GetCallHistory RPC error", error);
        resolve(
          NextResponse.json(
            { success: false, message: "Unable to contact gRPC server", callLogs: [] },
            { status: 500 }
          )
        );
        return;
      }

      console.log("[API] GetCallHistory RPC response", response);
      resolve(NextResponse.json(response));
    });
  });
}
