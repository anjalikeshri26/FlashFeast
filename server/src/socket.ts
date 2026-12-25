import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { config } from "./config";

let io: Server | null = null;

export function initSocket(server: HttpServer) {
  io = new Server(server, { cors: { origin: config.clientOrigin } });
  io.on("connection", (s) => {
    const orderId = s.handshake.query.orderId;
    if (typeof orderId === "string") s.join(`order:${orderId}`);
  });
}

export function emitOrderStatus(orderId: string, status: string, etaMinutes: number) {
  const payload = { orderId, status, etaMinutes };
  io?.to(`order:${orderId}`).emit("order:status", payload);
  io?.to("kitchen").emit("order:status", payload);
}
