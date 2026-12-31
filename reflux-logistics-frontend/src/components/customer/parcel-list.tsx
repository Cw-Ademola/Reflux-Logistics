"use client";

import { useCallback, useEffect, useState } from "react";
import { DeliveryStatus } from "@/components/delivery-status";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

type Parcel = {
  _id: string; status: string; description: string; pickupAddress: string; dropoffAddress: string;
  recipientName: string; feeKobo: number; createdAt: string;
};

export function ParcelList() {
  const [list, setList] = useState<Parcel[] | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch("parcels")
    .then((data) => setList(data.parcels))
    .catch((err: Error) => setMessage(err.message)), []);
  useEffect(() => {
    load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function cancel(id: string) {
    if (!window.confirm("Cancel this delivery? Don’t cancel if you’ve paid the driver.")) return;
    try {
      await apiFetch(`parcels/${id}/cancel`, { method: "POST" });
      setMessage("Delivery cancelled.");
    } catch (err) {
      setMessage((err as Error).message);
    }
    await load();
  }

  return (
    <div className="max-w-xl space-y-4">
      <p role="status">{message}</p>
      {list?.length === 0 && <p>No deliveries yet.</p>}
      {list?.map((parcel) => (
        <section key={parcel._id} className="space-y-2 rounded-xl border border-line p-4">
          <h2 className="text-lg font-bold">{parcel.description} · estimate {naira(parcel.feeKobo)}</h2>
          <p>{new Date(parcel.createdAt).toLocaleString("en-NG")}</p>
          <p>From: {parcel.pickupAddress}</p>
          <p>To: {parcel.recipientName}, {parcel.dropoffAddress}</p>
          {parcel.status === "cancelled" ? <p className="font-semibold">Cancelled</p> : <DeliveryStatus orderId={parcel._id} />}
          {["searching", "offered", "negotiating", "accepted", "at_pickup"].includes(parcel.status) && (
            <button type="button" className="underline" onClick={() => cancel(parcel._id)}>Cancel delivery</button>
          )}
        </section>
      ))}
    </div>
  );
}