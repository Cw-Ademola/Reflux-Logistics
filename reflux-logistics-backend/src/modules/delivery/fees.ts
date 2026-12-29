import { PricingSettings, TownRoute } from "../pricing/pricing.model.js";

// Returns the fee for each town this restaurant can deliver to.
// Same-town is a flat fee until road distance (Google Maps) is added here.
export async function feesFrom(pickupTown: string) {
  const settings = await PricingSettings.findOne({ key: "delivery" });
  const routes = await TownRoute.find({ from: pickupTown });
  const fees: Record<string, number> = { [pickupTown]: settings?.firstKmKobo ?? 70000 };
  for (const route of routes) fees[route.to] = route.priceKobo;
  return fees;
}