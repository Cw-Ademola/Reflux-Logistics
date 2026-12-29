import { randomBytes } from "node:crypto";
import mongoose, { type Types } from "mongoose";
import { Delivery } from "../delivery/delivery.model.js";
import { Order } from "../orders/order.model.js";
import { User } from "../users/user.model.js";
import { Invoice } from "./invoice.model.js";

type Line = { deliveryId: Types.ObjectId; salesKobo: number; bps: number };
type Field = "driverInvoiceId" | "restaurantInvoiceId";

// Bills every completed, not yet billed job up to the end of the month.
export async function createDrafts(month: string) {
  const [year, m] = month.split("-").map(Number);
  // Midnight in Nigeria is 23:00 UTC the day before.
  const end = new Date(Date.UTC(year, m, 1) - 60 * 60 * 1000);
  const done = { status: "delivered" as const, completedAt: { $lt: end } };

  const drivers = new Map<string, Line[]>();
  for (const job of await Delivery.find({ ...done, driverId: { $ne: null }, driverInvoiceId: null })) {
    const key = String(job.driverId);
    drivers.set(key, [...(drivers.get(key) ?? []), { deliveryId: job._id, salesKobo: job.feeKobo, bps: job.commissionBps }]);
  }

  const restaurants = new Map<string, Line[]>();
  for (const job of await Delivery.find({ ...done, kind: "food", restaurantInvoiceId: null })) {
    const order = await Order.findById(job.orderId);
    if (!order) continue;
    const key = String(order.restaurantId);
    restaurants.set(key, [...(restaurants.get(key) ?? []), { deliveryId: job._id, salesKobo: order.totalKobo, bps: order.commissionBps }]);
  }

  let created = 0;
  const groups: [Map<string, Line[]>, "driver" | "restaurant_owner", Field][] = [
    [drivers, "driver", "driverInvoiceId"],
    [restaurants, "restaurant_owner", "restaurantInvoiceId"],
  ];
  for (const [group, role, field] of groups) {
    for (const [partnerId, lines] of group) {
      const partner = await User.findById(partnerId);
      if (!partner) continue;

      // The invoice and the "billed" marks are saved together, or not at all.
      await mongoose.connection.transaction(async (session) => {
        const [invoice] = await Invoice.create([{
          number: `RFX-${month}-${randomBytes(4).toString("hex").toUpperCase()}`,
          partnerId, partnerName: partner.fullName, role, month, jobs: lines.length,
          salesKobo: lines.reduce((sum, l) => sum + l.salesKobo, 0),
          commissionKobo: lines.reduce((sum, l) => sum + Math.round((l.salesKobo * l.bps) / 10000), 0),
        }], { session });

        const marked = await Delivery.updateMany(
          { _id: { $in: lines.map((l) => l.deliveryId) }, [field]: null },
          { [field]: invoice._id },
          { session },
        );
        if (marked.modifiedCount !== lines.length) throw new Error("Jobs were billed by someone else");
      });
      created++;
    }
  }
  return created;
}