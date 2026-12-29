"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";
import type { Pricing } from "@/lib/pricing";

const select = "mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal";

export function DeliveryForm() {
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [requestId, setRequestId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    setRequestId(crypto.randomUUID());
    apiFetch("pricing").then(setPricing).catch((err: Error) => setMessage(err.message));
  }, []);

  let fee: number | undefined;
  if (pricing && from && to) {
    fee = from === to ? pricing.settings.firstKmKobo
      : pricing.routes.find((r) => r.from === from && r.to === to)?.priceKobo;
  }

  async function book(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setMessage("");
    try {
      await apiFetch("parcels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, requestId, expectedFeeKobo: fee }),
      });
      setBooked(true);
    } catch (err) {
      setMessage((err as Error).message);
      setBusy(false);
    }
  }

  if (booked) {
    return (
      <p role="status">
        Booked. We’re finding a driver.{" "}
        <Link href="/customer/deliveries" className="underline">Track your delivery</Link>
      </p>
    );
  }

  const town = (name: string, label: string, value: string, set: (v: string) => void) => (
    <label className="block font-semibold">{label}
      <select name={name} required value={value} onChange={(e) => set(e.target.value)} className={select}>
        <option value="">Choose a town</option>
        {pricing?.settings.towns.map((t) => <option key={t}>{t}</option>)}
      </select>
    </label>
  );

  return (
    <form onSubmit={book} className="space-y-4">
      <h2 className="text-xl font-bold">Pickup</h2>
      {town("pickupTown", "Pickup town", from, setFrom)}
      <Field label="Pickup address and landmark" name="pickupAddress" />
      <Field label="Sender’s phone" name="senderPhone" type="tel" />

      <h2 className="text-xl font-bold">Destination</h2>
      {town("dropoffTown", "Destination town", to, setTo)}
      <Field label="Destination address and landmark" name="dropoffAddress" />
      <Field label="Recipient’s name" name="recipientName" />
      <Field label="Recipient’s phone" name="recipientPhone" type="tel" />

      <h2 className="text-xl font-bold">Package</h2>
      <label className="block font-semibold">Package type
        <select name="packageType" className={select}>
          <option>Document</option>
          <option>Personal package</option>
          <option>Business package</option>
        </select>
      </label>
      <Field label="What’s inside?" name="description" />
      <Field label="Weight (kg, up to 25)" name="weightKg" type="number" min="0.1" max="25" step="0.1" />
      <label className="flex gap-2">
        <input type="checkbox" required />
        <span>This parcel contains nothing illegal or dangerous.</span>
      </label>

      {from && to && (
        <p className="font-semibold">
          {fee ? `Delivery fee: ${naira(fee)}. Pay the driver at pickup.` : "We don’t deliver on this route yet."}
        </p>
      )}
      <button disabled={!fee || busy} className="rounded-lg bg-orange px-5 py-3 font-semibold disabled:opacity-60">
        Book delivery
      </button>
      <p role="alert">{message}</p>
    </form>
  );
}