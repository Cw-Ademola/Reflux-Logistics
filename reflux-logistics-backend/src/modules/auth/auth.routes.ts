import argon2 from "argon2";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { User } from "../users/user.model.js";
import { loginSchema, registerSchema } from "./auth.schema.js";
import { Session } from "./session.model.js";
import { cookieOptions, hashToken, startSession } from "./tokens.js";

export const auth = Router();

const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
// Used when an email is unknown, so both cases take similar time.
const dummyHash = await argon2.hash("not-a-real-password");

const publicUser = (user: { id: string; fullName: string; email: string; role: string; status: string }) =>
  ({ id: user.id, fullName: user.fullName, email: user.email, role: user.role, status: user.status });

auth.post("/register", limit, async (req, res) => {
  const { password, accountType, ...details } = registerSchema.parse(req.body);
  const role = accountType === "restaurant" ? "restaurant_owner" : accountType;

  try {
    const user = await User.create({
      ...details,
      role,
      status: accountType === "customer" ? "active" : "pending",
      passwordHash: await argon2.hash(password),
    });
    const accessToken = await startSession(res, user.id);
    res.status(201).json({ user: publicUser(user), accessToken });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw fail(409, "That email or phone number is already registered");
    }
    throw error;
  }
});

auth.post("/login", limit, async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email }).select("+passwordHash");
  const valid = await argon2.verify(user?.passwordHash ?? dummyHash, password);

  if (!user || !valid) throw fail(401, "Wrong email or password");
  if (user.status === "suspended") throw fail(403, "This account is suspended");

  const accessToken = await startSession(res, user.id);
  res.json({ user: publicUser(user), accessToken });
});

auth.post("/refresh", async (req, res) => {
  const token: string | undefined = req.cookies.refreshToken;
  if (!token) throw fail(401, "Please log in");

  // Atomic: each refresh token can only be used once.
  const session = await Session.findOneAndUpdate(
    { tokenHash: hashToken(token), revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() },
  );

  if (!session) {
    // A used token came back, so it may be stolen: end that whole login.
    const old = await Session.findOne({ tokenHash: hashToken(token) });
    if (old) await Session.updateMany({ family: old.family }, { revokedAt: new Date() });
    throw fail(401, "Please log in again");
  }

  const user = await User.findById(session.userId);
  if (!user || user.status === "suspended") throw fail(401, "Please log in again");

  const accessToken = await startSession(res, user.id, session.family);
  res.json({ user: publicUser(user), accessToken });
});

auth.post("/logout", async (req, res) => {
  const token: string | undefined = req.cookies.refreshToken;
  if (token) {
    const session = await Session.findOne({ tokenHash: hashToken(token) });
    if (session) await Session.updateMany({ family: session.family }, { revokedAt: new Date() });
  }
  res.clearCookie("refreshToken", cookieOptions).status(204).end();
});