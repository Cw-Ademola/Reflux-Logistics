import type { Types } from "mongoose";
import { Order } from "../orders/order.model.js";
import { Parcel } from "../parcels/parcel.model.js";
import { PartnerProfile } from "../partners/partner.model.js";

export const detailsOf = async (userId: string | Types.ObjectId) =>
  ((await PartnerProfile.findOne({ userId }))?.details ?? {}) as Record<string, string>;

// What the driver sees. Private details appear only after accepting.
export async function jobDetails(kind: string, id: Types.ObjectId, accepted: boolean) {
  if (kind === "parcel") {
    const p = (await Parcel.findById(id))!;
    return {
      title: `${p.packageType}: ${p.description} (${p.weightKg} kg)`,
      pickup: accepted ? p.pickupAddress : p.pickupTown,
      dropoff: accepted ? p.dropoffAddress : p.dropoffTown,
      contacts: accepted ? [
        { label: "Sender", phone: p.senderPhone },
        { label: p.recipientName, phone: p.recipientPhone },
      ] : [],
    };
  }
  const order = (await Order.findById(id))!;
  const restaurant = await detailsOf(order.restaurantId);
  return {
    title: `Food from ${order.restaurantName}`,
    pickup: `${restaurant.address}, near ${restaurant.landmark}`,
    dropoff: accepted ? `${order.address}, near ${order.landmark}` : order.town,
    contacts: accepted ? [{ label: order.customerName, phone: order.phone }] : [],
  };
}

// Returns null unless this person is part of the order or parcel.
export async function accessTo(refId: string, userId: Types.ObjectId) {
  const order = await Order.findOne({ _id: refId, $or: [{ customerId: userId }, { restaurantId: userId }] });
  if (order) return { id: order._id, isCustomer: order.customerId.equals(userId) };
  const parcel = await Parcel.findOne({ _id: refId, customerId: userId });
  return parcel ? { id: parcel._id, isCustomer: true } : null;
}