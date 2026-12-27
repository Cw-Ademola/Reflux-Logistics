import { model, Schema } from "mongoose";

const profileSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  details: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true });

export const PartnerProfile = model("PartnerProfile", profileSchema);