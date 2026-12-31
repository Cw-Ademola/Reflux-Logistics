import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.js";
import { Delivery } from "../delivery/delivery.model.js";
import { jobDetails } from "../delivery/subject.js";
import { User } from "../users/user.model.js";
import { AuditLog } from "./audit.model.js";
import { allow, fail } from "./roles.js";

const STUCK_MS = 10 * 60_000;
const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid ID");
const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("assign"), driverId: id }),
  z.object({ action: z.literal("reassign") }),
  z.object({ action: z.literal("cancel") }),
]);

export const operations = Router();
operations.use(requireAuth, allow("dispatcher", "admin", "super_admin"));

operations.get("/", async (_req, res) => {
  const jobs = await Delivery.find({ status: { $nin: ["delivered", "cancelled"] } }).sort({ createdAt: 1 }).limit(100);
  const drivers = await User.find({ role: "driver", status: "active", online: true }).select("fullName phone town");
  const holders = await User.find({ _id: { $in: jobs.map((j) => j.holderId) } }).select("fullName phone");

  res.json({
    jobs: await Promise.all(jobs.map(async (job) => {
      const holder = holders.find((h) => job.holderId?.equals(h._id));
      const { title, pickup, dropoff, contacts } = await jobDetails(job.kind, job.orderId, true);
      return {
        id: job.id, status: job.status, town: job.town, feeKobo: job.feeKobo, paidReported: job.paidReported,
        stuck: Date.now() - job.updatedAt.getTime() > STUCK_MS,
        title, pickup, dropoff, contacts,
        driver: holder && { name: holder.fullName, phone: holder.phone },
      };
    })),
    drivers: drivers.map((d) => ({
      id: d.id, name: d.fullName, phone: d.phone, town: d.town,
      busy: jobs.some((j) => j.holderId?.equals(d._id)),
    })),
  });
});

operations.post("/:id", async (req, res) => {
  const body = actionSchema.parse(req.body);
  const jobId = id.parse(req.params.id);
  const job = await Delivery.findById(jobId);
  if (!job) throw fail(404, "Delivery not found");

  if (body.action === "assign") {
    // The driver still has to accept.
    const driver = await User.findOne({ _id: body.driverId, role: "driver", status: "active", online: true, town: job.town });
    if (!driver) throw fail(400, "Choose an online driver in the pickup town");
    if (await Delivery.exists({ holderId: driver._id })) throw fail(409, "That driver already has a job");
    const result = await Delivery.updateOne(
      { _id: jobId, status: "searching" },
      { status: "offered", holderId: driver._id, offerExpiresAt: new Date(Date.now() + 60_000) },
    );
    if (!result.modifiedCount) throw fail(409, "This delivery isn’t waiting for a driver");
  } else {
    // Once money has been reported or received, staff must sort it out by phone.
    const open = { _id: jobId, paidReported: false,
      status: { $in: ["searching", "offered", "negotiating", "accepted", "at_pickup"] as const } };
    const result = await Delivery.updateOne(open, body.action === "cancel"
      ? { status: "cancelled", $unset: { holderId: 1, turn: 1 } }
      : { status: "searching", $unset: { holderId: 1, turn: 1 }, ...(job.holderId && { $addToSet: { rejectedBy: job.holderId } }) });
    if (!result.matchedCount) throw fail(409, "Too late to change this delivery here. Call the driver and customer.");
  }

  await AuditLog.create({ actorId: res.locals.user._id, action: `delivery ${body.action}`, targetId: job._id });
  res.json({ done: true });
});