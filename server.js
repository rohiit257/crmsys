const { grpc, crmProto } = require("./lib/grpc/proto");
const { customers, callLogs, tickets } = require("./data/store");

function logRpc(method, payload) {
  console.log(`[gRPC] ${method}`, payload);
}

function login(call, callback) {
  const { username, password } = call.request;
  logRpc("Login", call.request);

  if (
    (username === "admin" && password === "admin123") ||
    (username === "agent" && password === "agent123")
  ) {
    return callback(null, {
      success: true,
      message: "Login successful",
      token: `token-${username}`,
      username
    });
  }

  return callback(null, {
    success: false,
    message: "Invalid username or password",
    token: "",
    username: ""
  });
}

function getCustomerByPhone(call, callback) {
  const { phone } = call.request;
  logRpc("GetCustomerByPhone", call.request);

  const customer = customers.find((item) => item.phone === phone);

  if (!customer) {
    return callback(null, {
      success: false,
      message: "Customer not found",
      customer: null
    });
  }

  return callback(null, {
    success: true,
    message: "Customer found",
    customer
  });
}

function addCallLog(call, callback) {
  const { customerId, agentName, notes, outcome } = call.request;
  logRpc("AddCallLog", call.request);

  const customerExists = customers.some((item) => item.id === customerId);
  if (!customerExists) {
    return callback(null, {
      success: false,
      message: "Customer does not exist"
    });
  }

  callLogs.unshift({
    id: `call-${callLogs.length + 1}`,
    customerId,
    agentName,
    notes,
    outcome,
    createdAt: new Date().toISOString()
  });

  return callback(null, {
    success: true,
    message: "Call log added successfully"
  });
}

function createTicket(call, callback) {
  const { customerId, title, description, priority } = call.request;
  logRpc("CreateTicket", call.request);

  const customerExists = customers.some((item) => item.id === customerId);
  if (!customerExists) {
    return callback(null, {
      success: false,
      message: "Customer does not exist"
    });
  }

  tickets.unshift({
    id: `ticket-${tickets.length + 1}`,
    customerId,
    title,
    description,
    priority,
    createdAt: new Date().toISOString()
  });

  return callback(null, {
    success: true,
    message: "Ticket created successfully"
  });
}

function getCallHistory(call, callback) {
  const { customerId } = call.request;
  logRpc("GetCallHistory", call.request);

  const history = callLogs.filter((item) => item.customerId === customerId);

  return callback(null, {
    success: true,
    message: history.length ? "Call history fetched" : "No call history found",
    callLogs: history
  });
}

function main() {
  const server = new grpc.Server();

  server.addService(crmProto.CRMService.service, {
    Login: login,
    GetCustomerByPhone: getCustomerByPhone,
    AddCallLog: addCallLog,
    CreateTicket: createTicket,
    GetCallHistory: getCallHistory
  });

  server.bindAsync(
    "0.0.0.0:50051",
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error("Failed to start gRPC server:", error);
        return;
      }

      console.log(`gRPC CRM server running on port ${port}`);
    }
  );
}

main();
