import { overdueIds } from "../invoices/invoice.model.js";
import { User } from "../users/user.model.js";
import { Delivery } from "./delivery.model.js";

const OFFER_MS = 45_000;
const RETRY_MS = 5 * 60_000;

export async function assignDrivers() {
  // A negotiation with no reply releases the driver.
  for (const old of await Delivery.find({ status: "negotiating", replyBy: { $lt: new Date() } })) {
    await Delivery.updateOne(
      { _id: old._id, status: "negotiating", replyBy: old.replyBy },
      { status: "searching", $unset: { holderId: 1, turn: 1 }, $addToSet: { rejectedBy: old.holderId } },
    );
  }

  // Expired offers go back into the queue.
  for (const old of await Delivery.find({ status: "offered", offerExpiresAt: { $lt: new Date() } })) {
    await Delivery.updateOne(
      { _id: old._id, status: "offered", holderId: old.holderId },
      { status: "searching", $unset: { holderId: 1 }, $addToSet: { rejectedBy: old.holderId } },
    );
  }

  for (const job of await Delivery.find({ status: "searching" }).sort({ createdAt: 1 }).limit(20)) {
    const busy = await Delivery.distinct("holderId", { holderId: { $type: "objectId" } });
    const overdue = await overdueIds();
    const driver = await User.findOne({
      role: "driver", status: "active", online: true, town: job.town,
      _id: { $nin: [...busy, ...overdue, ...job.rejectedBy] },
    }).sort({ lastOfferedAt: 1 });

    if (!driver) {
      // Everyone said no: after a while, ask again.
      if (job.rejectedBy.length && Date.now() - job.updatedAt.getTime() > RETRY_MS) {
        await Delivery.updateOne({ _id: job._id }, { rejectedBy: [] });
      }
      continue;
    }

    try {
      await Delivery.updateOne(
        { _id: job._id, status: "searching" },
        { status: "offered", holderId: driver._id, offerExpiresAt: new Date(Date.now() + OFFER_MS) },
      );
      await User.updateOne({ _id: driver._id }, { lastOfferedAt: new Date() });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
    }
  }
}