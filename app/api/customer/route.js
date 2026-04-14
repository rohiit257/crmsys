import { NextResponse } from "next/server";

const { createClient } = require("../../../lib/grpc/client");

export async function POST(request) {
  const body = await request.json();

  return new Promise((resolve) => {
    const client = createClient();
    client.GetCustomerByPhone(body, (error, response) => {
      if (error) {
        console.error("[API] GetCustomerByPhone RPC error", error);
        resolve(
          NextResponse.json(
            { success: false, message: "Unable to contact gRPC server" },
            { status: 500 }
          )
        );
        return;
      }

      console.log("[API] GetCustomerByPhone RPC response", response);
      resolve(
        NextResponse.json(response, {
          status: response.success ? 200 : 404
        })
      );
    });
  });
}
