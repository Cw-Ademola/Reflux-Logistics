import { model, Schema } from "mongoose";

const required = { type: String, required: true };

const parcelSchema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  requestId: required,
  pickupTown: required, pickupAddress: required, senderPhone: required,
  dropoffTown: required, dropoffAddress: required, recipientName: required, recipientPhone: required,
  packageType: required, description: required,
  weightKg: { type: Number, required: true },
  feeKobo: { type: Number, required: true },
}, { timestamps: true });

parcelSchema.index({ customerId: 1, requestId: 1 }, { unique: true });

export const Parcel = model("Parcel", parcelSchema);