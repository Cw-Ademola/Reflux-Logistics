"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Field } from "@/components/field";
import { FileField } from "@/components/file-field";
import { apiFetch } from "@/lib/api";

type Item = { _id: string; name: string; category: string; priceKobo: number; imageUrl: string; available: boolean };

const json = (method: string, body: object): RequestInit =>
  ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function MenuManager() {
  const [items, setItems] = useState<Item[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => apiFetch("menu").then((data) => setItems(data.items));

  useEffect(() => {
    load().catch((err: Error) => setMessage(err.message));
  }, []);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setMessage("Saving…");
    try {
      await action();
      await load();
      setMessage(success);
      return true;
    } catch (err) {
      setMessage((err as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = new FormData(form);
    if (await run(() => apiFetch("menu", { method: "POST", body }), "Item added.")) form.reset();
  }

  return (
    <div className="max-w-xl space-y-8">
      <form onSubmit={add} className="space-y-4">
        <h2 className="text-xl font-bold">Add a food or drink</h2>
        <Field label="Item name" name="name" />
        <Field label="Category" name="category" placeholder="Rice dishes or drinks" />
        <Field label="Description" name="description" />
        <Field label="Price (₦)" name="price" type="number" min="1" step="0.01" />
        <FileField label="Photo" name="photo" accept="image/jpeg,image/png" />
        <button disabled={busy} className="rounded-lg bg-orange px-5 py-3 font-semibold disabled:opacity-60">Add item</button>
      </form>
      <p role="status">{message}</p>

      {items.map((item) => (
        <section key={item._id} className="flex gap-4 rounded-xl border border-line p-4">
          <Image src={item.imageUrl} alt={item.name} width={96} height={96} unoptimized
            className="size-24 rounded-lg object-cover" />
          <div className="min-w-0 space-y-2">
            <h3 className="font-bold">{item.name}</h3>
            <p>{item.category} · {item.available ? "Available" : "Unavailable"}</p>
            <form className="flex gap-2" onSubmit={(e) => {
              e.preventDefault();
              const price = new FormData(e.currentTarget).get("price");
              run(() => apiFetch(`menu/${item._id}`, json("PATCH", { price })), "Price updated.");
            }}>
              <input name="price" type="number" min="1" step="0.01" required defaultValue={item.priceKobo / 100}
                aria-label={`Price of ${item.name} in naira`} className="w-28 rounded-lg border border-navy/40 p-2" />
              <button disabled={busy} className="underline">Update price</button>
            </form>
            <div className="flex gap-4">
              <button type="button" disabled={busy} className="underline"
                onClick={() => run(() => apiFetch(`menu/${item._id}`, json("PATCH", { available: !item.available })), "Availability updated.")}>
                Mark {item.available ? "unavailable" : "available"}
              </button>
              <button type="button" disabled={busy} className="underline" onClick={() => {
                if (window.confirm(`Delete ${item.name}?`)) run(() => apiFetch(`menu/${item._id}`, { method: "DELETE" }), "Item deleted.");
              }}>Delete</button>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}