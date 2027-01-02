import { model, Schema } from "mongoose";

const required = { type: String, required: true };

const addressSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  label: required, state: required, town: required, area: required, street: required, landmark: required,
}, { timestamps: true });

export const Address = model("Address", addressSchema);