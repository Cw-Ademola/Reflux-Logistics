import { Router, type RequestHandler } from "express";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { env } from "../../config/env.js";
import { requireAuth } from "../../middleware/auth.js";
import { Delivery } from "../delivery/delivery.model.js";
import { feesFrom } from "../delivery/fees.js";
import { overdueIds } from "../invoices/invoice.model.js";
import { MenuItem } from "../menu/menu.model.js";
import { PartnerProfile } from "../partners/partner.model.js";
import { User } from "../users/user.model.js";
import { Order } from "./order.model.js";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");

const cartSchema = z.object({
  restaurantId: id,
  items: z.array(z.object({ id, quantity: z.number().int().min(1).max(20) })).min(1, "Your cart is empty").max(30),
});
const orderSchema = cartSchema.extend({
  requestId: z.uuid(),
  expectedTotalKobo: z.number().int(),
  expectedFeeKobo: z.number().int(),
  phone: z.string().trim().regex(/^(\+234|0)[789][01]\d{8}$/, "Enter a Nigerian phone number"),
  state: z.string().trim().min(2, "Enter the state").max(50),
  town: z.string().trim().min(2, "Enter the town").max(80),
  area: z.string().trim().min(2, "Enter the area").max(100),
  street: z.string().trim().min(2, "Enter the street address").max(200),
  landmark: z.string().trim().min(2, "Enter a landmark").max(100),
  details: z.string().trim().max(200).optional(),
  // Only sent when the customer shares their location.
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
});
const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("accept") }),
  z.object({ action: z.literal("reject"), reason: z.string().trim().min(5, "Give a reason").max(300) }),
  z.object({ action: z.literal("paid"), senderName: z.string().trim().min(2, "Enter the name you paid from").max(100) }),
  z.object({ action: z.literal("confirm") }),
  z.object({ action: z.literal("not_received") }),
  z.object({ action: z.literal("ready") }),
  z.object({ action: z.literal("cancel") }),
]);

// Who may do each action, and which status it moves from and to.
const moves = {
  accept: { by: "restaurant_owner", from: ["awaiting_acceptance"], to: "awaiting_payment" },
  reject: { by: "restaurant_owner", from: ["awaiting_acceptance"], to: "rejected" },
  paid: { by: "customer", from: ["awaiting_payment"], to: "awaiting_confirmation" },
  confirm: { by: "restaurant_owner", from: ["awaiting_confirmation"], to: "preparing" },
  not_received: { by: "restaurant_owner", from: ["awaiting_confirmation"], to: "awaiting_payment" },
  ready: { by: "restaurant_owner", from: ["preparing"], to: "ready" },
  cancel: { by: "customer", from: ["awaiting_acceptance", "awaiting_payment"], to: "cancelled" },
} as const;

const only = (role: string): RequestHandler => (_req, res, next) => {
  if (res.locals.user.role !== role) throw fail(403, "You can’t do this");
  next();
};

// Prices always come from the database, never from the browser.
async function price({ restaurantId, items }: z.infer<typeof cartSchema>) {
  const owner = await User.findOne({ _id: restaurantId, role: "restaurant_owner", status: "active" });
  const profile = await PartnerProfile.findOne({ userId: restaurantId });
  if (!owner || !profile) throw fail(404, "Restaurant not found");
  if (!owner.town) throw fail(409, "This restaurant isn’t set up for delivery yet");
  if ((await overdueIds()).some((partner) => partner.equals(owner._id))) {
    throw fail(409, "This restaurant isn’t taking orders right now");
  }

  const found = await MenuItem.find({ _id: { $in: items.map((i) => i.id) }, restaurantId, available: true });
  const lines = items.map((wanted) => {
    const item = found.find((f) => f.id === wanted.id);
    if (!item) throw fail(409, "An item is no longer available. Reopen the menu.");
    return { name: item.name, priceKobo: item.priceKobo, quantity: wanted.quantity };
  });
  const totalKobo = lines.reduce((sum, line) => sum + line.priceKobo * line.quantity, 0);
  const fees = await feesFrom(owner.town);
  return { lines, totalKobo, fees, details: profile.details as Record<string, string> };
}

export const orders = Router();
orders.use(requireAuth);

orders.post("/quote", only("customer"), async (req, res) => {
  const { lines, totalKobo, fees } = await price(cartSchema.parse(req.body));
  res.json({ items: lines, totalKobo, fees });
});

orders.post("/", only("customer"), async (req, res) => {
  const body = orderSchema.parse(req.body);
  const user = res.locals.user;

  const existing = await Order.findOne({ customerId: user._id, requestId: body.requestId });
  if (existing) {
    res.json({ order: existing });
    return;
  }

  const { lines, totalKobo, details, fees } = await price(body);
  const deliveryFeeKobo = fees[body.town];
  if (!deliveryFeeKobo) throw fail(400, "This restaurant doesn’t deliver to that town yet");
  if (totalKobo !== body.expectedTotalKobo || deliveryFeeKobo !== body.expectedFeeKobo) {
    throw fail(409, "A price changed. Close checkout and open it again.");
  }

  const order = await Order.create({
    customerId: user._id, restaurantId: body.restaurantId, requestId: body.requestId,
    restaurantName: details.restaurantName, items: lines, totalKobo, deliveryFeeKobo,
    commissionBps: env.COMMISSION_BPS, customerName: user.fullName, phone: body.phone, landmark: body.landmark,
    address: [body.details, body.street, body.area, body.town, body.state].filter(Boolean).join(", "),
    town: body.town, lat: body.lat, lng: body.lng,
    status: "awaiting_acceptance",
    history: [{ status: "awaiting_acceptance", by: user._id, at: new Date() }],
  });
  res.status(201).json({ order });
});

// Bank details: only for the customer's own order, after the restaurant accepts.
orders.get("/:id/payment", only("customer"), async (req, res) => {
  const order = await Order.findOne({
    _id: id.parse(req.params.id), customerId: res.locals.user._id, status: "awaiting_payment",
  });
  if (!order) throw fail(404, "This order isn’t waiting for payment");

  const profile = await PartnerProfile.findOne({ userId: order.restaurantId });
  if (!profile) throw fail(404, "Payment details not found");
  const { bankName, accountNumber, accountName } = profile.details as Record<string, string>;
  res.json({ bankName, accountNumber, accountName });
});

orders.get("/", async (_req, res) => {
  const { _id, role } = res.locals.user;
  if (role !== "customer" && role !== "restaurant_owner") throw fail(403, "You can’t view orders here");
  const filter = role === "customer" ? { customerId: _id } : { restaurantId: _id };
  res.json({ orders: await Order.find(filter).sort({ createdAt: -1 }).limit(50) });
});

orders.post("/:id/action", async (req, res) => {
  const body = actionSchema.parse(req.body);
  const user = res.locals.user;
  const { by, from, to } = moves[body.action];
  if (user.role !== by) throw fail(403, "You can’t do this");

  // Only your own order, and only from the expected status.
  const owner = by === "customer" ? { customerId: user._id } : { restaurantId: user._id };
  const order = await Order.findOneAndUpdate(
    { _id: id.parse(req.params.id), ...owner, status: { $in: [...from] } },
    {
      status: to,
      ...(body.action === "reject" && { reason: body.reason }),
      ...(body.action === "paid" && { senderName: body.senderName }),
      $push: { history: { status: to, by: user._id, at: new Date() } },
    },
    { new: true },
  );
  if (!order) throw fail(409, "This order has already changed. Refresh the list.");

  // Food is ready: start looking for a driver in the restaurant's town.
  if (body.action === "ready" && order.deliveryFeeKobo && user.town) {
    await Delivery.create({
      orderId: order._id, town: user.town, feeKobo: order.deliveryFeeKobo,
      commissionBps: env.COMMISSION_BPS, code: String(randomInt(1000, 10000)),
    });
  }
  res.json({ order });
});