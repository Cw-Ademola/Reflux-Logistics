import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { AuditLog } from "../admin/audit.model.js";
import { PricingSettings, TownRoute } from "./pricing.model.js";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const amount = z.coerce.number().positive("Enter a price above zero").max(1_000_000);
const town = z.string().trim().min(2, "Enter the town").max(80);

const settingsSchema = z.object({
  firstKm: amount, secondKm: amount, extraKm: amount, interTownStart: amount,
  towns: z.array(town).max(200),
});
const routeSchema = z.object({ from: town, to: town, price: amount });
const negotiationSchema = z.object({
  negotiationEnabled: z.boolean(),
  belowPercent: z.coerce.number().min(0).max(50),
  abovePercent: z.coerce.number().min(0).max(100),
});

const adminOnly: RequestHandler = (_req, res, next) => {
  if (!["admin", "super_admin"].includes(res.locals.user.role)) throw fail(403, "Admins only");
  next();
};
const getSettings = () => PricingSettings.findOneAndUpdate(
  { key: "delivery" }, {}, { upsert: true, new: true, setDefaultsOnInsert: true },
);
const toKobo = (naira: number) => Math.round(naira * 100);

export const pricing = Router();
pricing.use(requireAuth);

pricing.get("/", async (_req, res) => {
  res.json({ settings: await getSettings(), routes: await TownRoute.find().sort({ from: 1, to: 1 }) });
});

pricing.put("/settings", adminOnly, async (req, res) => {
  const body = settingsSchema.parse(req.body);
  const towns = [...new Set(body.towns)].sort();
  const settings = await getSettings();

  settings.set({
    firstKmKobo: toKobo(body.firstKm), secondKmKobo: toKobo(body.secondKm),
    extraKmKobo: toKobo(body.extraKm), interTownStartKobo: toKobo(body.interTownStart), towns,
  });
  await settings.save();
  // Removing a town removes its routes too.
  await TownRoute.deleteMany({ $or: [{ from: { $nin: towns } }, { to: { $nin: towns } }] });
  await AuditLog.create({ actorId: res.locals.user._id, action: "changed pricing", targetId: settings._id });
  res.json({ saved: true });
});

pricing.put("/negotiation", adminOnly, async (req, res) => {
  const body = negotiationSchema.parse(req.body);
  const settings = await getSettings();
  settings.set(body);
  await settings.save();
  await AuditLog.create({ actorId: res.locals.user._id, action: "changed negotiation rules", targetId: settings._id });
  res.json({ saved: true });
});

pricing.put("/routes", adminOnly, async (req, res) => {
  const { from, to, price } = routeSchema.parse(req.body);
  const settings = await getSettings();
  if (from === to) throw fail(400, "Choose two different towns");
  if (!settings.towns.includes(from) || !settings.towns.includes(to)) throw fail(400, "Add both towns first");
  if (toKobo(price) < settings.interTownStartKobo) throw fail(400, "Price is below the inter-town starting price");

  await TownRoute.updateOne({ from, to }, { priceKobo: toKobo(price) }, { upsert: true });
  await AuditLog.create({
    actorId: res.locals.user._id, action: "set route price", targetId: settings._id,
    note: `${from} to ${to}: ${price}`,
  });
  res.json({ saved: true });
});

pricing.delete("/routes/:id", adminOnly, async (req, res) => {
  const routeId = String(req.params.id);
  if (!/^[a-f0-9]{24}$/i.test(routeId)) throw fail(400, "Invalid ID");
  await TownRoute.deleteOne({ _id: routeId });
  res.json({ deleted: true });
});