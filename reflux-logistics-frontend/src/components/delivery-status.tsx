"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

type Delivery = {
  status: string; feeKobo: number; paidReported: boolean; code?: string;
  driver: { name: string; phone: string } | null;
  bank?: { bankName: string; accountNumber: string; accountName: string };
};

const labels: Record<string, string> = {
  searching: "Looking for a driver", offered: "Looking for a driver", accepted: "Driver is going to the restaurant",
  at_pickup: "Driver is at the restaurant", paid: "Delivery fee paid", collected: "Food is on the way",
  delivered: "Delivered",
};

export function DeliveryStatus({ orderId }: { orderId: string }) {
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch(`delivery/order/${orderId}`)
    .then((data) => setDelivery(data.delivery))
    .catch((err: Error) => setMessage(err.message)), [orderId]);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 10000);
    return () => window.clearInterval(timer);
  }, [load]);

  if (!delivery) return <p role="status">{message}</p>;

  async function reportPaid() {
    try {
      await apiFetch(`delivery/order/${orderId}/paid`, { method: "POST" });
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <div className="space-y-2 rounded-lg border border-orange p-3">
      <p className="font-semibold">{labels[delivery.status]}</p>
      {delivery.driver && <p>Driver: {delivery.driver.name} · {delivery.driver.phone}</p>}
      {delivery.bank && (
        <>
          <p>Pay the driver <strong>{naira(delivery.feeKobo)}</strong>:</p>
          <p>{delivery.bank.bankName} · <span className="select-all font-bold">{delivery.bank.accountNumber}</span></p>
          <p>{delivery.bank.accountName}</p>
          {delivery.paidReported ? <p>Waiting for the driver to confirm.</p> : (
            <button type="button" onClick={reportPaid} className="rounded-lg bg-orange px-4 py-2 font-semibold">
              I’ve paid the driver
            </button>
          )}
        </>
      )}
      {delivery.code && delivery.status === "collected" && (
        <p>Give this code to the driver when you get your food: <strong className="text-xl">{delivery.code}</strong></p>
      )}
      <p role="status">{message}</p>
    </div>
  );
}