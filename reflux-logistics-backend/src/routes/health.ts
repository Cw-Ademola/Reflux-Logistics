import { Router } from "express";
import mongoose from "mongoose";

export const health = Router();

health.get("/live", (_req, res) => {
  res.json({ status: "ok" });
});

health.get("/ready", (_req, res) => {
  const up = mongoose.connection.readyState === 1;
  res.status(up ? 200 : 503).json({ database: up ? "connected" : "disconnected" });
});