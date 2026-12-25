import express from "express";
import cors from "cors";
import helmet from "helmet";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { config } from "./config";
import { errorHandler } from "./middleware/errors";
import { auth } from "./routes/auth";
import { menu } from "./routes/menu";
import { checkout } from "./routes/checkout";
import { payments } from "./routes/payments";
import { orders } from "./routes/orders";
import { admin } from "./routes/admin";
import { initSocket } from "./socket";
import { loadStockIntoRedis } from "./services/inventory";
import { startHoldSweeper, startOutboxRelay } from "./services/orders";

const app = express();
app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: config.clientOrigin }));

// payments router parses its own bodies (the webhook needs the raw bytes)
app.use("/api/payments", payments);
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", auth);
app.use("/api/menu", menu);
app.use("/api/checkout", checkout);
app.use("/api/orders", orders);
app.use("/api/admin", admin);
const dist = fileURLToPath(new URL("../../web/dist", import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|socket\.io).*/, (_req, res) => res.sendFile("index.html", { root: dist }));
}
app.use(errorHandler);
process.on("unhandledRejection", (e) => console.error(e));

const server = createServer(app);
initSocket(server);

await loadStockIntoRedis();
startHoldSweeper();
startOutboxRelay();

server.listen(config.port, () => console.log(`FlashFeast API on http://localhost:${config.port}`));
