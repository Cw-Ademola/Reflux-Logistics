"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";
import { LocationPicker } from "@/components/location/location-picker";

type Quote = { totalKobo: number; fees: Record<string, number> };
export type Cart = { restaurantId: string; items: { id: string; quantity: number }[] };

const post = (body: object): RequestInit =>
  ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function Checkout({ cart }: { cart: Cart }) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [requestId] = useState(() => crypto.randomUUID());
  const [message, setMessage] = useState("Checking prices…");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    apiFetch("orders/quote", post(cart))
      .then((data) => { setQuote(data); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, [cart]);

  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setMessage("");
    try {
            await apiFetch("orders", post({
        ...cart, ...fields, requestId,
        expectedTotalKobo: quote!.totalKobo, expectedFeeKobo: quote!.fees[String(fields.town)],
      }));
      setPlaced(true);
    } catch (err) {
      setMessage((err as Error).message);
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <p role="status">
        Order sent. Don’t pay until the restaurant accepts it.{" "}
        <Link href="/customer/food-orders" className="underline">View your orders</Link>
      </p>
    );
  }
  if (!quote) return <p role="status">{message}</p>;

  return (
    <form onSubmit={placeOrder} className="space-y-4 rounded-xl border border-orange p-4">
      <h3 className="text-xl font-bold">Checkout</h3>
      <div>
        <p>Food total: <strong>{naira(quote.totalKobo)}</strong></p>
        <p className="mt-2">You pay only after the restaurant accepts. The delivery fee is paid to the driver at pickup.</p>
      </div>
      <LocationPicker fees={quote.fees} />
      <Field label="Phone number" name="phone" type="tel" />
      <button disabled={busy} className="rounded-lg bg-orange px-5 py-3 font-semibold disabled:opacity-60">
        Send order
      </button>
      <p role="alert">{message}</p>
    </form>
  );
}