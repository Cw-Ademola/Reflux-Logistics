import argon2 from "argon2";
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { registerSchema } from "../auth/auth.schema.js";
import { Session } from "../auth/session.model.js";
import { Delivery } from "../delivery/delivery.model.js";
import { Order } from "../orders/order.model.js";
import { User } from "../users/user.model.js";
import { AuditLog } from "./audit.model.js";
import { allow, fail } from "./roles.js";

const roles = z.enum(["customer", "driver", "restaurant_owner"]);
const staffSchema = registerSchema.omit({ accountType: true }).extend({
  password: z.string().min(12, "Use at least 12 characters").max(128),
  role: z.enum(["dispatcher", "admin"]),
});

export const adminUsers = Router();
adminUsers.use(requireAuth, allow("admin", "super_admin"));

adminUsers.get("/overview", async (_req, res) => {
  const [customers, drivers, restaurants, pending, activeDeliveries, delivered, orders] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    User.countDocuments({ role: "driver", status: "active" }),
    User.countDocuments({ role: "restaurant_owner", status: "active" }),
    User.countDocuments({ status: "pending" }),
    Delivery.countDocuments({ status: { $nin: ["delivered", "cancelled"] } }),
    Delivery.countDocuments({ status: "delivered" }),
    Order.countDocuments(),
  ]);
  res.json({ counts: {
    Customers: customers, "Approved drivers": drivers, "Approved restaurants": restaurants,
    "Waiting for approval": pending, "Active deliveries": activeDeliveries,
    "Completed deliveries": delivered, "Food orders": orders,
  } });
});

adminUsers.get("/users", async (req, res) => {
  const users = await User.find({ role: roles.parse(req.query.role) }).sort({ createdAt: -1 }).limit(100);
  res.json({ users: users.map((u) => ({ id: u.id, name: u.fullName, email: u.email, phone: u.phone, status: u.status })) });
});

adminUsers.post("/users/:id/status", async (req, res) => {
  const { status } = z.object({ status: z.enum(["active", "suspended"]) }).parse(req.body);
  const userId = String(req.params.id);
  if (!/^[a-f0-9]{24}$/i.test(userId)) throw fail(400, "Invalid ID");

  // Staff accounts can't be changed here, and only suspended accounts can be restored.
  const result = await User.updateOne(
    { _id: userId, role: { $in: roles.options }, status: status === "active" ? "suspended" : "active" },
    { status, online: false },
  );
  if (!result.modifiedCount) throw fail(409, "This account can’t be changed");
  if (status === "suspended") await Session.updateMany({ userId }, { revokedAt: new Date() });
  await AuditLog.create({ actorId: res.locals.user._id, action: `set ${status}`, targetId: userId });
  res.json({ done: true });
});

adminUsers.post("/team", allow("super_admin"), async (req, res) => {
  const { password, ...details } = staffSchema.parse(req.body);
  try {
    const user = await User.create({ ...details, status: "active", passwordHash: await argon2.hash(password) });
    await AuditLog.create({ actorId: res.locals.user._id, action: `created ${details.role}`, targetId: user._id });
    res.status(201).json({ done: true });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw fail(409, "That email or phone is already registered");
    throw error;
  }
});