import { WebSocket, WebSocketServer } from "ws";
import { getEnergyReadings } from "./app/data.ts";

const server = new WebSocketServer({
  port: Number(process.env.ENERGY_WS_PORT ?? 3001),
  path: "/energy",
  maxPayload: 1024, // 1 KB
});

// Broadcast energy readings to all connected clients every 5 seconds
server.on("connection", socket => {
  // Log any errors that occur on the socket
  socket.on("error", error => console.warn(error.message));
  // Send the initial energy readings to the client upon connection
  socket.send(JSON.stringify(getEnergyReadings()));
});

// Broadcast energy readings to all connected clients every 5 seconds
const timer = setInterval(() => {
  if (!server.clients.size) return;
  const message = JSON.stringify(getEnergyReadings());
  // Send the message to all connected clients that are ready to receive it
  for (const socket of server.clients) {
    if (socket.readyState === WebSocket.OPEN && !socket.bufferedAmount) { // Only send if the socket is open and not buffered
      socket.send(message);
    }
  }
}, 5000);// 5 seconds

server.on("close", () => clearInterval(timer));
