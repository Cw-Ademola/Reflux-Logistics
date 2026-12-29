import { model, Schema } from "mongoose";

const orderSchema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  restaurantId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  // Stops a double click from creating two orders.
  requestId: { type: String, required: true },
  // Copies, so later menu changes don't alter old orders.
  restaurantName: { type: String, required: true },
  items: [{ _id: false, name: String, priceKobo: Number, quantity: Number }],
  totalKobo: { type: Number, required: true },
  deliveryFeeKobo: Number,
  commissionBps: { type: Number, required: true },
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  landmark: { type: String, required: true },
  town: String,
  lat: Number,
  lng: Number,
  // Filled in when the customer reports the transfer.
  senderName: String,
  status: { type: String, required: true,
    enum: ["awaiting_acceptance", "awaiting_payment", "awaiting_confirmation", "preparing", "ready", "rejected", "cancelled"] },
  reason: String,
  history: [{ _id: false, status: String, by: Schema.Types.ObjectId, at: Date }],
}, { timestamps: true });

orderSchema.index({ customerId: 1, requestId: 1 }, { unique: true });

export const Order = model("Order", orderSchema);