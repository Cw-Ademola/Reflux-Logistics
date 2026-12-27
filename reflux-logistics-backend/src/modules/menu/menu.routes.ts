import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { deleteMenuImage, uploadMenuImage } from "./images.js";
import { MenuItem } from "./menu.model.js";

const price = z.coerce.number().positive("Enter a price").max(1_000_000);
const itemSchema = z.object({
  name: z.string().trim().min(2, "Enter the item name").max(100),
  category: z.string().trim().min(2, "Enter a category").max(50),
  description: z.string().trim().min(2, "Enter a description").max(300),
  price,
});
const changeSchema = z.object({ price: price.optional(), available: z.boolean().optional() });
const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const isImage = (buffer: Buffer) =>
  ["ffd8ff", "89504e47"].some((start) => buffer.toString("hex", 0, 4).startsWith(start));
const fail = (status: number, message: string) => Object.assign(new Error(message), { status });

export const menu = Router();
menu.use(requireAuth);
menu.use((_req, res, next) => {
  if (res.locals.user.role !== "restaurant_owner") throw fail(403, "Only restaurant owners manage menus");
  next();
});

// Every query includes restaurantId, so one restaurant can't touch another's items.
menu.get("/", async (_req, res) => {
  res.json({ items: await MenuItem.find({ restaurantId: res.locals.user._id }).sort({ category: 1, name: 1 }) });
});

menu.post("/", upload.single("photo"), async (req, res) => {
  const { price: naira, ...fields } = itemSchema.parse(req.body);
  if (!req.file || !isImage(req.file.buffer)) throw fail(400, "Choose a JPG or PNG photo");

  const image = await uploadMenuImage(req.file.buffer);
  const item = await MenuItem.create({
    ...fields, ...image, priceKobo: Math.round(naira * 100), restaurantId: res.locals.user._id,
  });
  res.status(201).json({ item });
});

menu.patch("/:id", async (req, res) => {
  const { price: naira, available } = changeSchema.parse(req.body);
  const item = await MenuItem.findOne({ _id: id.parse(req.params.id), restaurantId: res.locals.user._id });
  if (!item) throw fail(404, "Item not found");

  if (naira !== undefined) item.priceKobo = Math.round(naira * 100);
  if (available !== undefined) item.available = available;
  await item.save();
  res.json({ item });
});

menu.delete("/:id", async (req, res) => {
  const item = await MenuItem.findOneAndDelete({ _id: id.parse(req.params.id), restaurantId: res.locals.user._id });
  if (!item) throw fail(404, "Item not found");
  await deleteMenuImage(item.imageId).catch((error) => req.log.error(error));
  res.json({ deleted: true });
});