import { model, Schema } from "mongoose";

const deliverySchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
  town: { type: String, required: true },
  feeKobo: { type: Number, required: true },
  commissionBps: { type: Number, required: true },
  status: { type: String, required: true, default: "searching",
    enum: ["searching", "offered", "accepted", "at_pickup", "paid", "collected", "delivered"] },
  // The driver currently offered or doing this job.
  holderId: { type: Schema.Types.ObjectId, ref: "User" },
  offerExpiresAt: Date,
  rejectedBy: [{ type: Schema.Types.ObjectId }],
  paidReported: { type: Boolean, default: false },
  code: { type: String, required: true },
  codeAttempts: { type: Number, default: 0 },
}, { timestamps: true });

// The database itself stops one driver from holding two jobs.
deliverySchema.index({ holderId: 1 }, { unique: true, partialFilterExpression: { holderId: { $type: "objectId" } } });

export const Delivery = model("Delivery", deliverySchema);