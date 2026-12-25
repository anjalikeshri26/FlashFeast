import { Router } from "express";
import { ah } from "../middleware/errors";
import { stockLevels } from "../services/inventory";
import { catalog } from "../services/catalog";

export const menu = Router();

/** Live availability — the frontend can grey out sold-out dishes */
menu.get("/availability", ah(async (_req, res) => {
  const { dishes } = await catalog();
  const stock = await stockLevels();
  res.json([...dishes.values()].map((d) => ({ id: d.id, active: d.active, stock: stock[d.id] ?? 0 })));
}));
