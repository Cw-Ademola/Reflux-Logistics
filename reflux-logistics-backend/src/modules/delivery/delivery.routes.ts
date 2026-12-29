import { Router } from "express";
import type { Types } from "mongoose";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { Order } from "../orders/order.model.js";
import { PartnerProfile } from "../partners/partner.model.js";
import { PricingSettings } from "../pricing/pricing.model.js";
import { User } from "../users/user.model.js";
import { Delivery } from "./delivery.model.js";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");
const meSchema = z.object({ town: z.string().trim().min(2, "Choose a town"), online: z.boolean().optional() });
const actionSchema = z.object({
  action: z.enum(["accept", "reject", "arrived", "payment_received", "collected", "delivered", "give_up"]),
  code: z.string().optional(),
});

const detailsOf = async (userId: string | Types.ObjectId) =>
  ((await PartnerProfile.findOne({ userId }))?.details ?? {}) as Record<string, string>;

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
  const order = (await Order.findById(job.orderId))!;
  const restaurant = await detailsOf(order.restaurantId);
  const accepted = job.status !== "offered";

  res.json({
    job: {
      id: job.id, status: job.status, feeKobo: job.feeKobo, paidReported: job.paidReported,
      restaurantName: order.restaurantName,
      pickup: `${restaurant.address}, near ${restaurant.landmark}`,
      // Customer details are shared only after the driver accepts.
      dropoff: accepted ? `${order.address}, near ${order.landmark}` : order.town,
      customerName: accepted ? order.customerName : undefined,
      phone: accepted ? order.phone : undefined,
    },
  });
});

delivery.post("/job/:id/action", async (req, res) => {
  const user = res.locals.user;
  if (user.role !== "driver") throw fail(403, "Drivers only");
  const { action, code } = actionSchema.parse(req.body);
  const jobId = id.parse(req.params.id);
  const job = await Delivery.findOne({ _id: jobId, holderId: user._id });
  if (!job) throw fail(409, "This job is no longer yours");

  const release = { status: "searching", paidReported: false, $unset: { holderId: 1 }, $addToSet: { rejectedBy: user._id } };
  type Status = "offered" | "accepted" | "at_pickup" | "paid" | "collected";
  const moves: Record<typeof action, { from: Status[]; change: object }> = {
    accept: { from: ["offered"], change: { status: "accepted" } },
    reject: { from: ["offered"], change: release },
    arrived: { from: ["accepted"], change: { status: "at_pickup" } },
    payment_received: { from: ["at_pickup"], change: { status: "paid" } },
    collected: { from: ["paid"], change: { status: "collected" } },
    delivered: { from: ["collected"], change: { status: "delivered", $unset: { holderId: 1 } } },
    give_up: { from: ["accepted", "at_pickup"], change: release },
  };

  if (action === "delivered") {
    if (job.codeAttempts >= 5) throw fail(429, "Too many wrong codes. Contact Reflux.");
    if (code !== job.code) {
      await Delivery.updateOne({ _id: jobId }, { $inc: { codeAttempts: 1 } });
      throw fail(400, "Wrong delivery code");
    }
  }
  if (action === "accept" && job.offerExpiresAt! < new Date()) throw fail(409, "This offer has expired");

  const { from, change } = moves[action];
  const result = await Delivery.updateOne({ _id: jobId, holderId: user._id, status: { $in: from } }, change);
  if (!result.modifiedCount) throw fail(409, "This job has already changed");
  res.json({ done: true });
});

// For the customer and the restaurant of an order.
delivery.get("/order/:orderId", async (req, res) => {
  const user = res.locals.user;
  const orderId = id.parse(req.params.orderId);
  const order = await Order.findOne({ _id: orderId, $or: [{ customerId: user._id }, { restaurantId: user._id }] });
  const job = order && await Delivery.findOne({ orderId });
  if (!order || !job) {
    res.json({ delivery: null });
    return;
  }

  const isCustomer = order.customerId.equals(user._id);
  const assigned = job.holderId && job.status !== "offered";
  const driver = assigned ? await User.findById(job.holderId) : null;
  let bank;
  if (isCustomer && driver && job.status === "at_pickup") {
    const { bankName, accountNumber, accountName } = await detailsOf(driver._id);
    bank = { bankName, accountNumber, accountName };
  }

  res.json({
    delivery: {
      status: job.status, feeKobo: job.feeKobo, paidReported: job.paidReported,
      driver: driver && { name: driver.fullName, phone: driver.phone },
      code: isCustomer ? job.code : undefined,
      bank,
    },
  });
});

delivery.post("/order/:orderId/paid", async (req, res) => {
  const order = await Order.findOne({ _id: id.parse(req.params.orderId), customerId: res.locals.user._id });
  if (!order) throw fail(404, "Order not found");
  const result = await Delivery.updateOne({ orderId: order._id, status: "at_pickup" }, { paidReported: true });
  if (!result.matchedCount) throw fail(409, "The driver isn’t waiting for payment");
  res.json({ done: true });
});