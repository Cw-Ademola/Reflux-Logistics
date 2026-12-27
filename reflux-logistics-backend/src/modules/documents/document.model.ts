import { model, Schema } from "mongoose";

const documentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, required: true },
  publicId: { type: String, required: true },
  format: { type: String, required: true },
}, { timestamps: true });

documentSchema.index({ userId: 1, type: 1 }, { unique: true });

export const PartnerDocument = model("PartnerDocument", documentSchema);