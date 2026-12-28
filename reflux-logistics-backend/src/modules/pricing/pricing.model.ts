import { model, Schema } from "mongoose";

// One record holds the current rates. The defaults are the launch prices, in kobo.
const settingsSchema = new Schema({
  key: { type: String, required: true, unique: true, default: "delivery" },
  firstKmKobo: { type: Number, default: 70000 },
  secondKmKobo: { type: Number, default: 85000 },
  extraKmKobo: { type: Number, default: 15000 },
  interTownStartKobo: { type: Number, default: 150000 },
  towns: { type: [String], default: [] },
}, { timestamps: true });

const routeSchema = new Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  priceKobo: { type: Number, required: true },
});
routeSchema.index({ from: 1, to: 1 }, { unique: true });

export const PricingSettings = model("PricingSettings", settingsSchema);
export const TownRoute = model("TownRoute", routeSchema);