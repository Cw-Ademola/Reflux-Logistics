import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Response } from "express";
import { jwtVerify, SignJWT } from "jose";
import { env } from "../../config/env.js";
import { Session } from "./session.model.js";

const key = new TextEncoder().encode(env.JWT_SECRET);
const WEEK = 7 * 24 * 60 * 60 * 1000;

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/v1/auth",
};

// Sets the refresh cookie and returns a short-lived access token.
export async function startSession(res: Response, userId: string, family: string = randomUUID()) {
  const refreshToken = randomBytes(32).toString("hex");
  await Session.create({
    userId, family, tokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + WEEK),
  });
  res.cookie("refreshToken", refreshToken, { ...cookieOptions, maxAge: WEEK });

  return new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(key);
}

export async function readAccessToken(token: string) {
  const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
  return payload.sub;
}