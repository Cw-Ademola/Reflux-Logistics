"use client";

import { useCallback, useEffect, useState } from "react";
import { NegotiationPanel, type Negotiation } from "@/components/negotiation";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

type Delivery = {
  status: string; feeKobo: number; paidReported: boolean; code?: string;
  driver: { name: string; phone?: string } | null;
  negotiation: Negotiation | null;
  bank?: { bankName: string; accountNumber: string; accountName: string };
};

const labels: Record<string, string> = {
  searching: "Looking for a driver", offered: "Looking for a driver", negotiating: "Agreeing a price",
  accepted: "Driver is on the way to pickup", at_pickup: "Driver is at the pickup point",
  paid: "Delivery fee paid", collected: "On the way", delivered: "Delivered", cancelled: "Cancelled",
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

  async function send(path: string, body?: object) {
    try {
      await apiFetch(`delivery/order/${orderId}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      setMessage("");
    } catch (err) {
      setMessage((err as Error).message);
    }
    await load();
  }

  return (
    <div className="space-y-2 rounded-lg border border-orange p-3">
      <p className="font-semibold">{labels[delivery.status]}</p>
      <p>Delivery fee: {naira(delivery.feeKobo)}</p>
      {delivery.driver && <p>Driver: {delivery.driver.name}{delivery.driver.phone && ` · ${delivery.driver.phone}`}</p>}
      {delivery.negotiation && (
        <>
          <NegotiationPanel data={delivery.negotiation} side="customer" busy={false}
            onCounter={(amount) => send("negotiate", { action: "counter", amount })}
            onAccept={() => send("negotiate", { action: "accept" })} />
          <button type="button" className="underline" onClick={() => send("negotiate", { action: "another" })}>
            Find another driver
          </button>
        </>
      )}
      {delivery.bank && (
        <>
          <p>Pay the driver <strong>{naira(delivery.feeKobo)}</strong>:</p>
          <p>{delivery.bank.bankName} · <span className="select-all font-bold">{delivery.bank.accountNumber}</span></p>
          <p>{delivery.bank.accountName}</p>
          {delivery.paidReported ? <p>Waiting for the driver to confirm.</p> : (
            <button type="button" onClick={() => send("paid")} className="rounded-lg bg-orange px-4 py-2 font-semibold">
              I’ve paid the driver
            </button>
          )}
        </>
      )}
      {delivery.code && delivery.status === "collected" && (
        <p>Delivery code: <strong className="text-xl">{delivery.code}</strong>. Whoever receives it gives this to the driver.</p>
      )}
      <p role="status">{message}</p>
    </div>
  );
}