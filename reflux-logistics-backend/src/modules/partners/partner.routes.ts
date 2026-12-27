import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { PartnerProfile } from "./partner.model.js";

const text = (label: string) => z.string().trim().min(2, `Enter ${label}`).max(200);
const time = z.string().regex(/^\d{2}:\d{2}$/, "Enter a time");
const bank = {
  bankName: text("your bank name"),
  accountNumber: z.string().regex(/^\d{10}$/, "Account number must be 10 digits"),
  accountName: text("the account name"),
};

const schemas = {
  driver: z.object({
    address: text("your address"),
    vehicleType: z.enum(["motorcycle", "car"]),
    vehicleDetails: text("the make, model and colour"),
    plate: text("the plate number"),
    emergencyName: text("an emergency contact"),
    emergencyPhone: z.string().trim().regex(/^(\+234|0)[789][01]\d{8}$/, "Enter a Nigerian phone number"),
    ...bank,
  }),
  restaurant_owner: z.object({
    restaurantName: text("the restaurant name"),
    address: text("the address"),
    landmark: text("a landmark"),
    areas: text("your delivery areas"),
    days: text("your opening days"),
    opens: time,
    closes: time,
    ...bank,
  }),
};

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });

export const partnerProfile = Router();
partnerProfile.use(requireAuth);
partnerProfile.use((_req, res, next) => {
  if (!(res.locals.user.role in schemas)) throw fail(403, "Only drivers and restaurant owners have this profile");
  next();
});

partnerProfile.get("/", async (_req, res) => {
  const { _id, role, status } = res.locals.user;
  const profile = await PartnerProfile.findOne({ userId: _id });
  res.json({ role, status, details: profile?.details ?? null });
});

partnerProfile.put("/", async (req, res) => {
  const user = res.locals.user;
  const details = schemas[user.role as keyof typeof schemas].parse(req.body);

  // Approved partners can't silently change where customers send money.
  if (user.status === "active" && await PartnerProfile.exists({ userId: user._id })) {
    throw fail(403, "Your details are approved. Contact Reflux to change them.");
  }

  await PartnerProfile.updateOne({ userId: user._id }, { details }, { upsert: true });
  if (user.status === "rejected") await user.updateOne({ status: "pending" });
  res.json({ saved: true });
});