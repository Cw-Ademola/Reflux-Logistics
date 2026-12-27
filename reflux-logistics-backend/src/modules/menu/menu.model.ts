import { model, Schema } from "mongoose";

const menuItemSchema = new Schema({
  restaurantId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  // Money is stored in kobo, as a whole number.
  priceKobo: { type: Number, required: true, min: 1 },
  imageUrl: { type: String, required: true },
  imageId: { type: String, required: true },
  available: { type: Boolean, default: true },
}, { timestamps: true });

export const MenuItem = model("MenuItem", menuItemSchema);