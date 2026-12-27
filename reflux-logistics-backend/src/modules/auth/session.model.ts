import { model, Schema } from "mongoose";

const sessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  tokenHash: { type: String, required: true, unique: true },
  family: { type: String, required: true, index: true },
  revokedAt: { type: Date, default: null },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const Session = model("Session", sessionSchema);