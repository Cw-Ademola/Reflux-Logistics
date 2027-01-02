import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { AuditLog } from "../admin/audit.model.js";
import { allow, fail } from "../admin/roles.js";
import { Ticket } from "./ticket.model.js";

const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");
const message = z.string().trim().min(5, "Write a little more").max(2000);
const ticketSchema = z.object({ subject: z.string().trim().min(3, "Enter a subject").max(100), message });
const isAdmin = (role: string) => role === "admin" || role === "super_admin";

export const support = Router();
support.use(requireAuth, allow("customer", "driver", "restaurant_owner", "admin", "super_admin"));

// People see their own messages. Admins see everyone's.
support.get("/", async (_req, res) => {
  const { _id, role } = res.locals.user;
  const tickets = await Ticket.find(isAdmin(role) ? {} : { userId: _id })
    .sort({ status: 1, updatedAt: -1 }).limit(100);
  res.json({ tickets });
});

support.post("/", allow("customer", "driver", "restaurant_owner"), async (req, res) => {
  const body = ticketSchema.parse(req.body);
  const user = res.locals.user;
  if (await Ticket.countDocuments({ userId: user._id, status: "open" }) >= 5) {
    throw fail(429, "You already have 5 open messages. Reply to one of them instead.");
  }
  await Ticket.create({
    userId: user._id, userName: user.fullName, phone: user.phone, role: user.role, subject: body.subject,
    messages: [{ from: "user", text: body.message, at: new Date() }],
  });
  res.status(201).json({ sent: true });
});

support.post("/:id/reply", async (req, res) => {
  const { text } = z.object({ text: message }).parse(req.body);
  const { _id, role } = res.locals.user;
  const admin = isAdmin(role);
  const ticketId = id.parse(req.params.id);

  const result = await Ticket.updateOne(
    { _id: ticketId, ...(admin ? {} : { userId: _id }), "messages.49": { $exists: false } },
    { status: "open", $push: { messages: { from: admin ? "admin" : "user", text, at: new Date() } } },
  );
  if (!result.matchedCount) throw fail(409, "You can’t reply to this message");
  res.json({ sent: true });
});

support.post("/:id/resolve", allow("admin", "super_admin"), async (req, res) => {
  const ticketId = id.parse(req.params.id);
  await Ticket.updateOne({ _id: ticketId }, { status: "resolved" });
  await AuditLog.create({ actorId: res.locals.user._id, action: "resolved support message", targetId: ticketId });
  res.json({ done: true });
});