export type Pricing = {
  settings: { firstKmKobo: number; secondKmKobo: number; extraKmKobo: number; interTownStartKobo: number; towns: string[] };
  routes: { _id: string; from: string; to: string; priceKobo: number }[];
};

// Fractions of a kilometre round up.
export function localFee(distanceKm: number, s: Pricing["settings"]) {
  const km = Math.max(1, Math.ceil(distanceKm));
  return km === 1 ? s.firstKmKobo : s.secondKmKobo + (km - 2) * s.extraKmKobo;
}