import { randomInt } from "node:crypto";
import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { env } from "../../config/env.js";
import { requireAuth } from "../../middleware/auth.js";
import { Delivery } from "../delivery/delivery.model.js";
import { feesFrom } from "../delivery/fees.js";
import { Parcel } from "./parcel.model.js";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const text = (label: string) => z.string().trim().min(2, `Enter ${label}`).max(200);
const phone = z.string().trim().regex(/^(\+234|0)[789][01]\d{8}$/, "Enter a Nigerian phone number");

const parcelSchema = z.object({
  requestId: z.uuid(),
  expectedFeeKobo: z.number().int(),
  pickupTown: text("the pickup town"), pickupAddress: text("the pickup address"), senderPhone: phone,
  dropoffTown: text("the destination town"), dropoffAddress: text("the destination address"),
  recipientName: text("the recipient’s name"), recipientPhone: phone,
  packageType: z.enum(["Document", "Personal package", "Business package"]),
  description: text("what is inside"),
  // The pilot uses motorcycles.
  weightKg: z.coerce.number().positive("Enter the weight").max(25, "Parcels must be 25 kg or less"),
});

export const parcels = Router();
parcels.use(requireAuth);
parcels.use((_req, res, next) => {
  if (res.locals.user.role !== "customer") throw fail(403, "Customers only");
  next();
});

parcels.post("/", async (req, res) => {
  const { expectedFeeKobo, ...body } = parcelSchema.parse(req.body);
  const customerId = res.locals.user._id;

  if (await Parcel.exists({ customerId, requestId: body.requestId })) {
    res.json({ booked: true });
    return;
  }
  const feeKobo = (await feesFrom(body.pickupTown))[body.dropoffTown];
  if (!feeKobo) throw fail(400, "We don’t deliver on this route yet");
  if (feeKobo !== expectedFeeKobo) throw fail(409, "The price changed. Reload the page.");

  // Both records are saved together, or neither is.
  await mongoose.connection.transaction(async (session) => {
    const [parcel] = await Parcel.create([{ ...body, customerId, feeKobo }], { session });
    await Delivery.create([{
      orderId: parcel._id, kind: "parcel", town: body.pickupTown, feeKobo,
      commissionBps: env.COMMISSION_BPS, code: String(randomInt(1000, 10000)),
    }], { session });
  });
  res.status(201).json({ booked: true });
});

parcels.get("/", async (_req, res) => {
  const list = await Parcel.find({ customerId: res.locals.user._id }).sort({ createdAt: -1 }).limit(50);
  const jobs = await Delivery.find({ orderId: { $in: list.map((p) => p._id) } });
  res.json({
    parcels: list.map((parcel) => ({
      ...parcel.toObject(),
      status: jobs.find((job) => job.orderId.equals(parcel._id))?.status,
    })),
  });
});

parcels.post("/:id/cancel", async (req, res) => {
  const id = String(req.params.id);
  const parcel = /^[a-f0-9]{24}$/i.test(id)
    && await Parcel.findOne({ _id: id, customerId: res.locals.user._id });
  if (!parcel) throw fail(404, "Parcel not found");

  // Not allowed once the sender says they've paid.
  const result = await Delivery.updateOne(
        { orderId: parcel._id, status: { $in: ["searching", "offered", "negotiating", "accepted", "at_pickup"] }, paidReported: false },
    { status: "cancelled", $unset: { holderId: 1 } },
  );
  if (!result.modifiedCount) throw fail(409, "This delivery can no longer be cancelled");
  res.json({ cancelled: true });
});