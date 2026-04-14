/**
 * gRPC client helper — shared across API routes
 * Creates and caches a single CRMService stub.
 */

const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const PROTO_PATH = path.join(process.cwd(), "proto", "crm.proto");

let _client = null;

function getClient() {
  if (_client) return _client;

  const packageDef = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });

  const crmProto = grpc.loadPackageDefinition(packageDef).crm;

  _client = new crmProto.CRMService(
    "localhost:50051",
    grpc.credentials.createInsecure()
  );

  console.log("[gRPC Client] Connected to localhost:50051");
  return _client;
}

module.exports = { getClient };
