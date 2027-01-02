import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { allow, fail } from "../admin/roles.js";
import { Address } from "./address.model.js";

const text = (label: string) => z.string().trim().min(2, `Enter ${label}`).max(200);
const addressSchema = z.object({
  label: text("a name such as Home"), state: text("the state"), town: text("the town"),
  area: text("the area"), street: text("the street address"), landmark: text("a landmark"),
});

export const addresses = Router();
addresses.use(requireAuth, allow("customer"));

// Every query includes userId, so people only reach their own addresses.
addresses.get("/", async (_req, res) => {
  res.json({ addresses: await Address.find({ userId: res.locals.user._id }).sort({ label: 1 }) });
});

addresses.post("/", async (req, res) => {
  const body = addressSchema.parse(req.body);
  const userId = res.locals.user._id;
  if (await Address.countDocuments({ userId }) >= 10) throw fail(400, "You can save up to 10 addresses");
  await Address.create({ ...body, userId });
  res.status(201).json({ saved: true });
});

addresses.delete("/:id", async (req, res) => {
  const id = String(req.params.id);
  if (!/^[a-f0-9]{24}$/i.test(id)) throw fail(400, "Invalid ID");
  await Address.deleteOne({ _id: id, userId: res.locals.user._id });
  res.json({ deleted: true });
});