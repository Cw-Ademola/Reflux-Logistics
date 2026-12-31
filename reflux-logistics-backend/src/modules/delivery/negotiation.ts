import type { Types } from "mongoose";
import { PricingSettings } from "../pricing/pricing.model.js";
import { Delivery } from "./delivery.model.js";

const MAX_OFFERS = 3;
const REPLY_MS = 2 * 60_000;
const fail = (status: number, message: string) => Object.assign(new Error(message), { status });

type Job = InstanceType<typeof Delivery>;
type Side = "driver" | "customer";

const current = (job: Job) => job.offers.filter((o) => String(o.driverId) === String(job.holderId));

// What each side needs to show the negotiation.
export async function negotiationView(job: Job, side: Side) {
  const settings = await PricingSettings.findOne({ key: "delivery" });
  if (job.kind !== "parcel" || !settings?.negotiationEnabled || !job.holderId) return null;

  const naira = (percent: number) => (job.feeKobo * percent) / 100 / 100;
  const offers = current(job);
  return {
    offers: offers.map((o) => ({ by: o.by, kobo: o.kobo })),
    minKobo: Math.ceil(naira(100 - settings.belowPercent)) * 100,
    maxKobo: Math.floor(naira(100 + settings.abovePercent)) * 100,
    myTurn: job.status === "offered" ? side === "driver" : job.status === "negotiating" && job.turn === side,
    offersLeft: MAX_OFFERS - offers.filter((o) => o.by === side).length,
  };
}

export async function counter(job: Job, side: Side, amount: number) {
  const view = await negotiationView(job, side);
  if (!view?.myTurn) throw fail(409, "It isn’t your turn to make an offer");
  if (!view.offersLeft) throw fail(409, "You have no offers left");
  const kobo = Math.round(amount) * 100;
  if (!(kobo >= view.minKobo && kobo <= view.maxKobo)) {
    throw fail(400, `Offer between ₦${view.minKobo / 100} and ₦${view.maxKobo / 100}`);
  }

  // The offer count stops two requests landing at once.
  const result = await Delivery.updateOne(
    { _id: job._id, holderId: job.holderId, status: job.status, offers: { $size: job.offers.length } },
    {
      status: "negotiating",
      turn: side === "driver" ? "customer" : "driver",
      replyBy: new Date(Date.now() + REPLY_MS),
      $push: { offers: { driverId: job.holderId, by: side, kobo, at: new Date() } },
    },
  );
  if (!result.modifiedCount) throw fail(409, "This job has already changed");
}

// Accepting takes the other side's latest offer and locks the price.
export async function agree(job: Job, side: Side) {
  if (job.status !== "negotiating" || job.turn !== side) throw fail(409, "There is no offer for you to accept");
  const last = current(job).at(-1)!;
  const result = await Delivery.updateOne(
    { _id: job._id, holderId: job.holderId, status: "negotiating", offers: { $size: job.offers.length } },
    { status: "accepted", feeKobo: last.kobo!, $unset: { turn: 1, replyBy: 1 } },
  );
  if (!result.modifiedCount) throw fail(409, "This job has already changed");
}

export async function release(jobId: Types.ObjectId, driverId: Types.ObjectId) {
  await Delivery.updateOne(
    { _id: jobId, holderId: driverId, status: { $in: ["offered", "negotiating", "accepted", "at_pickup"] } },
    { status: "searching", paidReported: false, $unset: { holderId: 1, turn: 1 }, $addToSet: { rejectedBy: driverId } },
  );
}