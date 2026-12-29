"use client";

import { useCallback, useEffect, useState } from "react";
import { PaymentPanel } from "@/components/payment-panel";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";
import { DeliveryStatus } from "@/components/delivery-status";

type Order = {
  _id: string; restaurantName: string; customerName: string; phone: string; address: string; landmark: string;
  senderName?: string; totalKobo: number; status: string; reason?: string; createdAt: string;
  items: { name: string; quantity: number }[];
};

const labels: Record<string, string> = {
  awaiting_acceptance: "Waiting for the restaurant to accept",
  awaiting_payment: "Accepted. Waiting for payment",
  awaiting_confirmation: "Waiting for the restaurant to check payment",
  preparing: "Preparing",
  ready: "Ready for pickup",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export function OrderList({ forRestaurant = false }: { forRestaurant?: boolean }) {
  const [list, setList] = useState<Order[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => apiFetch("orders")
    .then((data) => setList(data.orders))
    .catch((err: Error) => setMessage(err.message)), []);

  // Checks for new orders every 30 seconds.
  useEffect(() => {
    load();
    const timer = window.setInterval(load, 30000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function act(order: Order, action: string, extra: object = {}) {
    setBusy(true);
    setMessage("");
    try {
      await apiFetch(`orders/${order._id}/action`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }),
      });
    } catch (err) {
      setMessage((err as Error).message);
    }
    await load();
    setBusy(false);
  }

  return (
    <div className="max-w-xl space-y-4">
      <p role="status">{message}</p>
      {list?.length === 0 && <p>No orders yet.</p>}
      {list?.map((order) => (
        <section key={order._id} className="space-y-2 rounded-xl border border-line p-4">
          <h2 className="text-lg font-bold">
            {forRestaurant ? order.customerName : order.restaurantName} · {naira(order.totalKobo)}
          </h2>
          <p className="font-semibold">{labels[order.status]}</p>
          <p>{new Date(order.createdAt).toLocaleString("en-NG")}</p>
          <ul>{order.items.map((item) => <li key={item.name}>{item.quantity} × {item.name}</li>)}</ul>
          {order.reason && <p>Reason: {order.reason}</p>}
          {forRestaurant && (
            <>
              <p>{order.phone} · {order.address}, near {order.landmark}</p>
              {order.senderName && <p>Paid from: {order.senderName}</p>}
            </>
          )}
          {!forRestaurant && order.status === "awaiting_payment" && (
            <PaymentPanel orderId={order._id} totalKobo={order.totalKobo} busy={busy}
              onPaid={(senderName) => act(order, "paid", { senderName })} />
          )}
          {!forRestaurant && ["awaiting_acceptance", "awaiting_payment"].includes(order.status) && (
            <button type="button" disabled={busy} className="underline" onClick={() => {
              if (window.confirm("Cancel this order? Don’t cancel if you have already paid.")) act(order, "cancel");
            }}>
              Cancel order
            </button>
          )}
          {forRestaurant && order.status === "awaiting_acceptance" && (
            <div className="space-y-2">
              <button type="button" disabled={busy} className="rounded-lg bg-orange px-4 py-2 font-semibold"
                onClick={() => act(order, "accept")}>
                Accept order
              </button>
              <form className="flex gap-2" onSubmit={(e) => {
                e.preventDefault();
                act(order, "reject", { reason: new FormData(e.currentTarget).get("reason") });
              }}>
                <input name="reason" required minLength={5} aria-label="Reason for rejection" placeholder="Reason"
                  className="min-w-0 flex-1 rounded-lg border border-navy/40 p-2" />
                <button disabled={busy} className="underline">Reject</button>
              </form>
            </div>
          )}
          {forRestaurant && order.status === "awaiting_confirmation" && (
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={busy} className="rounded-lg bg-orange px-4 py-2 font-semibold"
                onClick={() => {
                  if (window.confirm(`Is ${naira(order.totalKobo)} in your bank account?`)) act(order, "confirm");
                }}>
                Payment received, start preparing
              </button>
              <button type="button" disabled={busy} className="underline" onClick={() => act(order, "not_received")}>
                Money not received
              </button>
            </div>
          )}
          {forRestaurant && order.status === "preparing" && (
            <button type="button" disabled={busy} className="rounded-lg bg-orange px-4 py-2 font-semibold"
              onClick={() => act(order, "ready")}>
              Ready for pickup
            </button>
          )}
        </section>
      ))}
    </div>
  );
}