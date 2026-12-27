import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../../middleware/auth.js";
import { PartnerDocument } from "./document.model.js";
import { documentTypes as allowed } from "./required.js";
import { deletePrivate, uploadPrivate } from "./storage.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const fail = (status: number, message: string) => Object.assign(new Error(message), { status });

// Check the file's first bytes: a file name can be faked.
const isAllowedFile = (buffer: Buffer) =>
  ["ffd8ff", "89504e47", "25504446"].some((start) => buffer.toString("hex", 0, 4).startsWith(start));

export const documents = Router();
documents.use(requireAuth);
documents.use((_req, res, next) => {
  if (!allowed[res.locals.user.role]) throw fail(403, "Only drivers and restaurant owners upload documents");
  next();
});

documents.get("/", async (_req, res) => {
  const user = res.locals.user;
  const uploaded = await PartnerDocument.find({ userId: user.id });
  res.json({
    required: allowed[user.role], uploaded: uploaded.map((doc) => doc.type),
    status: user.status, reason: user.rejectionReason,
  });
});

documents.post("/", upload.single("file"), async (req, res) => {
  const user = res.locals.user;
  const type = String(req.body?.type);
  if (!allowed[user.role].includes(type)) throw fail(400, "Unknown document type");
  if (!req.file || !isAllowedFile(req.file.buffer)) throw fail(400, "Choose a JPG, PNG or PDF file");

  const saved = await uploadPrivate(req.file.buffer);
  const old = await PartnerDocument.findOneAndUpdate({ userId: user.id, type }, saved, { upsert: true });
  if (old) await deletePrivate(old.publicId).catch((error) => req.log.error(error));

  // A new upload sends a rejected application back for review.
  if (user.status === "rejected") await user.updateOne({ status: "pending" });

  res.status(201).json({ type });
});