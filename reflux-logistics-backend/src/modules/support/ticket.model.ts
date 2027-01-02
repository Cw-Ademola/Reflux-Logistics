import { model, Schema } from "mongoose";

const ticketSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  userName: { type: String, required: true },
  phone: { type: String, required: true },
  role: { type: String, required: true },
  subject: { type: String, required: true },
  messages: [{ _id: false, from: String, text: String, at: Date }],
  status: { type: String, enum: ["open", "resolved"], default: "open" },
}, { timestamps: true });

export const Ticket = model("Ticket", ticketSchema);