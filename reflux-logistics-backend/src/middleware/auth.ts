import type { RequestHandler } from "express";
import { readAccessToken } from "../modules/auth/tokens.js";
import { User } from "../modules/users/user.model.js";

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const userId = token ? await readAccessToken(token).catch(() => undefined) : undefined;
  const user = userId ? await User.findById(userId) : null;

  if (!user || user.status === "suspended") {
    res.status(401).json({ error: "Please log in" });
    return;
  }
  res.locals.user = user;
  next();
};