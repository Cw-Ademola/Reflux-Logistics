import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { PricingSettings } from "../pricing/pricing.model.js";
import { User } from "../users/user.model.js";
import { Delivery } from "./delivery.model.js";
import { agree, counter, negotiationView, release } from "./negotiation.js";
import { accessTo, detailsOf, jobDetails } from "./subject.js";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");
const meSchema = z.object({ town: z.string().trim().min(2, "Choose a town"), online: z.boolean().optional() });
const actionSchema = z.object({
  action: z.enum(["accept", "reject", "counter", "arrived", "payment_received", "collected", "delivered", "give_up"]),
  code: z.string().optional(),
  amount: z.coerce.number().positive().optional(),
});

export const delivery = Router();
delivery.use(requireAuth);

delivery.get("/me", async (_req, res) => {
  const { town, online } = res.locals.user;
  const settings = await PricingSettings.findOne({ key: "delivery" });
  res.json({ town: town ?? "", online: Boolean(online), towns: settings?.towns ?? [] });
});

delivery.put("/me", async (req, res) => {
  const user = res.locals.user;
  if (!["driver", "restaurant_owner"].includes(user.role) || user.status !== "active") {
    throw fail(403, "Your account must be approved first");
  }
  const body = meSchema.parse(req.body);
  const settings = await PricingSettings.findOne({ key: "delivery" });
  if (!settings?.towns.includes(body.town)) throw fail(400, "Choose a town from the list");

  await User.updateOne({ _id: user._id }, { town: body.town, online: user.role === "driver" && Boolean(body.online) });
  res.json({ saved: true });
});

delivery.get("/job", async (_req, res) => {
  const user = res.locals.user;
  if (user.role !== "driver") throw fail(403, "Drivers only");

  const job = await Delivery.findOne({ holderId: user._id });
  if (!job || (job.status === "offered" && job.offerExpiresAt! < new Date())) {
    res.json({ job: null });
    return;
  }
  res.json({
    job: {
      id: job.id, kind: job.kind, status: job.status, feeKobo: job.feeKobo, paidReported: job.paidReported,
      ...await jobDetails(job.kind, job.orderId, !["offered", "negotiating"].includes(job.status)),
      negotiation: await negotiationView(job, "driver"),
    },
  });
});

delivery.post("/job/:id/action", async (req, res) => {
  const user = res.locals.user;
  if (user.role !== "driver") throw fail(403, "Drivers only");
  const { action, code, amount } = actionSchema.parse(req.body);
  const jobId = id.parse(req.params.id);
  const job = await Delivery.findOne({ _id: jobId, holderId: user._id });
  if (!job) throw fail(409, "This job is no longer yours");
  if (job.status === "offered" && job.offerExpiresAt! < new Date()) throw fail(409, "This offer has expired");

  if (action === "counter") {
    await counter(job, "driver", amount ?? 0);
  } else if (action === "reject" || action === "give_up") {
    await release(job._id, user._id);
  } else if (action === "accept" && job.status === "negotiating") {
    await agree(job, "driver");
  } else {
    if (action === "delivered") {
      if (job.codeAttempts >= 5) throw fail(429, "Too many wrong codes. Contact Reflux.");
      if (code !== job.code) {
        await Delivery.updateOne({ _id: jobId }, { $inc: { codeAttempts: 1 } });
        throw fail(400, "Wrong delivery code");
      }
    }
    type Status = "offered" | "accepted" | "at_pickup" | "paid" | "collected";
    const moves: Record<typeof action, { from: Status; change: object }> = {
      accept: { from: "offered", change: { status: "accepted" } },
      arrived: { from: "accepted", change: { status: "at_pickup" } },
      payment_received: { from: "at_pickup", change: { status: "paid" } },
      collected: { from: "paid", change: { status: "collected" } },
      delivered: { from: "collected", change: {
        status: "delivered", driverId: user._id, completedAt: new Date(), $unset: { holderId: 1 },
      } },
    };
    const { from, change } = moves[action];
    const result = await Delivery.updateOne({ _id: jobId, holderId: user._id, status: from }, change);
    if (!result.modifiedCount) throw fail(409, "This job has already changed");
  }
  res.json({ done: true });
});

// For the people who are part of an order or parcel.
delivery.get("/order/:orderId", async (req, res) => {
  const access = await accessTo(id.parse(req.params.orderId), res.locals.user._id);
  const job = access && await Delivery.findOne({ orderId: access.id });
  if (!access || !job) {
    res.json({ delivery: null });
    return;
  }

  const assigned = job.holderId && job.status !== "offered";
  const agreed = !["offered", "negotiating"].includes(job.status);
  const driver = assigned ? await User.findById(job.holderId) : null;
  let bank;
  if (access.isCustomer && driver && job.status === "at_pickup") {
    const { bankName, accountNumber, accountName } = await detailsOf(driver._id);
    bank = { bankName, accountNumber, accountName };
  }

  res.json({
    delivery: {
      status: job.status, feeKobo: job.feeKobo, paidReported: job.paidReported,
      driver: driver && { name: driver.fullName, phone: agreed ? driver.phone : undefined },
      negotiation: access.isCustomer && job.status === "negotiating" ? await negotiationView(job, "customer") : null,
      code: access.isCustomer ? job.code : undefined,
      bank,
    },
  });
});

delivery.post("/order/:orderId/negotiate", async (req, res) => {
  const { action, amount } = z.object({
    action: z.enum(["accept", "counter", "another"]),
    amount: z.coerce.number().positive().optional(),
  }).parse(req.body);
  const access = await accessTo(id.parse(req.params.orderId), res.locals.user._id);
  const job = access?.isCustomer && await Delivery.findOne({ orderId: access.id, status: "negotiating" });
  if (!job) throw fail(409, "This negotiation has ended");

  if (action === "counter") await counter(job, "customer", amount ?? 0);
  else if (action === "accept") await agree(job, "customer");
  else await release(job._id, job.holderId!);
  res.json({ done: true });
});

delivery.post("/order/:orderId/paid", async (req, res) => {
  const access = await accessTo(id.parse(req.params.orderId), res.locals.user._id);
  if (!access?.isCustomer) throw fail(404, "Delivery not found");
  const result = await Delivery.updateOne({ orderId: access.id, status: "at_pickup" }, { paidReported: true });
  if (!result.matchedCount) throw fail(409, "The driver isn’t waiting for payment");
  res.json({ done: true });
});