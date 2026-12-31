import { model, Schema } from "mongoose";

// One record holds the current rates. The defaults are the launch prices, in kobo.
const settingsSchema = new Schema({
  key: { type: String, required: true, unique: true, default: "delivery" },
  firstKmKobo: { type: Number, default: 70000 },
  secondKmKobo: { type: Number, default: 85000 },
  extraKmKobo: { type: Number, default: 15000 },
  interTownStartKobo: { type: Number, default: 150000 },
  towns: { type: [String], default: [] },
  negotiationEnabled: { type: Boolean, default: false },
  // How far below and above the estimate an offer may go, in percent.
  belowPercent: { type: Number, default: 10 },
  abovePercent: { type: Number, default: 20 },
}, { timestamps: true });

const routeSchema = new Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  priceKobo: { type: Number, required: true },
});
routeSchema.index({ from: 1, to: 1 }, { unique: true });

export const PricingSettings = model("PricingSettings", settingsSchema);
export const TownRoute = model("TownRoute", routeSchema);