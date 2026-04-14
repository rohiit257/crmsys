const { grpc, crmProto } = require("./proto");

function createClient() {
  return new crmProto.CRMService(
    "localhost:50051",
    grpc.credentials.createInsecure()
  );
}

module.exports = { createClient };
