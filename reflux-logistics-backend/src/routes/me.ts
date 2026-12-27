import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

export const me = Router();

me.get("/", requireAuth, (_req, res) => {
  const { id, fullName, email, phone, role, status } = res.locals.user;
  res.json({ user: { id, fullName, email, phone, role, status } });
});