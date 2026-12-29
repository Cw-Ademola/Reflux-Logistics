import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { AuditLog } from "../admin/audit.model.js";
import { createDrafts } from "./generate.js";
import { CompanyAccount, Invoice } from "./invoice.model.js";

const DUE_DAYS = 7;
const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");
const monthSchema = z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a month") });
const paymentSchema = z.object({
  amount: z.coerce.number().positive("Enter the amount"),
  reference: z.string().trim().min(3, "Enter the bank reference").max(100),
  paidOn: z.coerce.date().max(new Date(Date.now() + 366 * 86400000)),
});
const accountSchema = z.object({
  bankName: z.string().trim().min(2, "Enter the bank name"),
  accountNumber: z.string().regex(/^\d{10}$/, "Account number must be 10 digits"),
  accountName: z.string().trim().min(2, "Enter the account name"),
});

const allow = (...roles: string[]): RequestHandler => (_req, res, next) => {
  if (!roles.includes(res.locals.user.role)) throw fail(403, "You can’t do this");
  next();
};
const admins = allow("admin", "super_admin");

export const invoices = Router();
invoices.use(requireAuth);

invoices.get("/", allow("driver", "restaurant_owner", "admin", "super_admin"), async (_req, res) => {
  const { _id, role } = res.locals.user;
  const isAdmin = role === "admin" || role === "super_admin";
  // Partners see only their own issued invoices.
  const filter = isAdmin ? {} : { partnerId: _id, status: "issued" as const };
  res.json({
    invoices: await Invoice.find(filter).select("-payments.recordedBy").sort({ createdAt: -1 }).limit(100),
    account: await CompanyAccount.findOne({ key: "company" }),
  });
});

invoices.post("/generate", admins, async (req, res) => {
  const { month } = monthSchema.parse(req.body);
  const created = await createDrafts(month);
  await AuditLog.create({ actorId: res.locals.user._id, action: `created ${created} invoices`, targetId: res.locals.user._id, note: month });
  res.json({ created });
});

invoices.post("/:id/issue", admins, async (req, res) => {
  if (!await CompanyAccount.exists({ key: "company" })) throw fail(400, "Add Reflux’s bank account first");
  const invoiceId = id.parse(req.params.id);
  const result = await Invoice.updateOne(
    { _id: invoiceId, status: "draft" },
    { status: "issued", dueDate: new Date(Date.now() + DUE_DAYS * 86400000) },
  );
  if (!result.modifiedCount) throw fail(409, "This invoice was already issued");
  await AuditLog.create({ actorId: res.locals.user._id, action: "issued invoice", targetId: invoiceId });
  res.json({ issued: true });
});

invoices.post("/:id/payments", admins, async (req, res) => {
  const { amount, reference, paidOn } = paymentSchema.parse(req.body);
  const amountKobo = Math.round(amount * 100);
  const invoiceId = id.parse(req.params.id);
  if (await Invoice.exists({ "payments.reference": reference })) throw fail(409, "That reference is already recorded");

  // One step, so a payment can't be counted twice or exceed the balance.
  const result = await Invoice.updateOne(
    {
      _id: invoiceId, status: "issued", "payments.reference": { $ne: reference },
      $expr: { $lte: [{ $add: ["$paidKobo", amountKobo] }, "$commissionKobo"] },
    },
    { $inc: { paidKobo: amountKobo }, $push: { payments: { amountKobo, reference, paidOn, recordedBy: res.locals.user._id } } },
  );
  if (!result.modifiedCount) throw fail(409, "Check the amount. It can’t be more than the balance.");
  await AuditLog.create({ actorId: res.locals.user._id, action: "recorded payment", targetId: invoiceId, note: reference });
  res.json({ recorded: true });
});

invoices.put("/account", allow("super_admin"), async (req, res) => {
  const account = accountSchema.parse(req.body);
  await CompanyAccount.updateOne({ key: "company" }, account, { upsert: true });
  await AuditLog.create({ actorId: res.locals.user._id, action: "changed company account", targetId: res.locals.user._id });
  res.json({ saved: true });
});