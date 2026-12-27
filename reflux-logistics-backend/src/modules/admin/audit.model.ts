import { model, Schema } from "mongoose";

const auditSchema = new Schema({
  actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, required: true },
  targetId: { type: Schema.Types.ObjectId, required: true },
  note: String,
}, { timestamps: true });

export const AuditLog = model("AuditLog", auditSchema);