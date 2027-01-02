import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { User } from "../modules/users/user.model.js";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name").max(100),
  phone: z.string().trim().regex(/^(\+234|0)[789][01]\d{8}$/, "Enter a Nigerian phone number")
    .transform((phone) => phone.replace(/^0/, "+234")),
});

export const me = Router();
me.use(requireAuth);

me.get("/", (_req, res) => {
  const { id, fullName, email, phone, role, status } = res.locals.user;
  res.json({ user: { id, fullName, email, phone, role, status } });
});

// Email isn't editable until email verification exists.
me.patch("/", async (req, res) => {
  if (res.locals.user.role !== "customer") {
    res.status(403).json({ error: "Contact Reflux to change your details" });
    return;
  }
  try {
    await User.updateOne({ _id: res.locals.user._id }, profileSchema.parse(req.body));
    res.json({ saved: true });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    res.status(409).json({ error: "That phone number is already in use" });
  }
});