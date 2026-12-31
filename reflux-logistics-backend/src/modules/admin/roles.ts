import type { RequestHandler } from "express";

export const fail = (status: number, message: string) => Object.assign(new Error(message), { status });

export const allow = (...roles: string[]): RequestHandler => (_req, res, next) => {
  if (!roles.includes(res.locals.user.role)) throw fail(403, "You can’t do this");
  next();
};