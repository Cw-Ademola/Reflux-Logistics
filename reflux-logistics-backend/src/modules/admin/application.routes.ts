import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { PartnerDocument } from "../documents/document.model.js";
import { documentTypes, optionalTypes } from "../documents/required.js";
import { temporaryLink } from "../documents/storage.js";
import { User } from "../users/user.model.js";
import { AuditLog } from "./audit.model.js";
import { PartnerProfile } from "../partners/partner.model.js";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");
const partnerRoles: ("driver" | "restaurant_owner")[] = ["driver", "restaurant_owner"];
const decisionSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({ decision: z.literal("reject"), reason: z.string().trim().min(5, "Give a reason").max(500) }),
]);

// Bank details are never sent to admins.
const withoutBank = (details?: Record<string, string>) => {
  if (!details) return null;
  const { bankName, accountNumber, accountName, ...rest } = details;
  return rest;
};

export const applications = Router();
applications.use(requireAuth);
applications.use((_req, res, next) => {
  if (!["admin", "super_admin"].includes(res.locals.user.role)) throw fail(403, "Admins only");
  next();
});

applications.get("/", async (_req, res) => {
  const users = await User.find({ status: "pending", role: { $in: partnerRoles } })
    .sort({ createdAt: 1 }).limit(50);
  const userIds = users.map((user) => user._id);
  const docs = await PartnerDocument.find({ userId: { $in: userIds } });
  const profiles = await PartnerProfile.find({ userId: { $in: userIds } });

  res.json({
    applications: users.map((user) => ({
      id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role,
      documents: docs.filter((doc) => doc.userId.equals(user._id)).map((doc) => doc.type),
            details: withoutBank(profiles.find((profile) => profile.userId.equals(user._id))?.details),
    })),
  });
});

applications.get("/:id/documents/:type", async (req, res) => {
  const userId = id.parse(req.params.id);
  const type = String(req.params.type);
  const doc = await PartnerDocument.findOne({ userId, type });
  if (!doc) throw fail(404, "Document not found");

  await AuditLog.create({ actorId: res.locals.user._id, action: `viewed ${type}`, targetId: userId });
  res.json({ url: temporaryLink(doc.publicId, doc.format) });
});

applications.post("/:id/decision", async (req, res) => {
  const userId = id.parse(req.params.id);
  const body = decisionSchema.parse(req.body);
  const user = await User.findOne({ _id: userId, status: "pending", role: { $in: partnerRoles } });
  if (!user) throw fail(409, "This application was already reviewed");

  if (body.decision === "approve") {
    const uploaded = (await PartnerDocument.find({ userId })).map((doc) => doc.type);
    const missing = documentTypes[user.role].filter((t) => !optionalTypes.includes(t) && !uploaded.includes(t));
    if (missing.length) throw fail(400, "Some required documents are missing");
  }

  const changes = body.decision === "approve"
    ? { status: "active", $unset: { rejectionReason: 1 } }
    : { status: "rejected", rejectionReason: body.reason };
  // Only succeeds while still pending, so two admins can't both decide.
  const result = await User.updateOne({ _id: userId, status: "pending" }, changes);
  if (!result.modifiedCount) throw fail(409, "This application was already reviewed");

  await AuditLog.create({
    actorId: res.locals.user._id, action: body.decision, targetId: userId,
    note: body.decision === "reject" ? body.reason : undefined,
  });
  res.json({ done: true });
});