"use client";

import { useCallback, useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";
import { localFee, type Pricing } from "@/lib/pricing";

const json = (method: string, body: object): RequestInit =>
  ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const select = "mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal";

export function PricingSettings() {
  const [data, setData] = useState<Pricing | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch("pricing").then(setData), []);
  useEffect(() => { load().catch((err: Error) => setMessage(err.message)); }, [load]);

  async function run(path: string, init: RequestInit) {
    setMessage("Saving…");
    try {
      await apiFetch(path, init);
      await load();
      setMessage("Saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  if (!data) return <p role="status">{message || "Loading…"}</p>;
  const { settings, routes } = data;

  return (
    <div className="max-w-md space-y-10">
      <p role="status" className="font-semibold">{message}</p>

      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const form = Object.fromEntries(new FormData(e.currentTarget));
        const towns = String(form.towns).split("\n").map((t) => t.trim()).filter(Boolean);
        run("pricing/settings", json("PUT", { ...form, towns }));
      }}>
        <h2 className="text-xl font-bold">Delivery rates (₦)</h2>
        <Field label="First kilometre" name="firstKm" type="number" min="1" defaultValue={settings.firstKmKobo / 100} />
        <Field label="Two kilometres" name="secondKm" type="number" min="1" defaultValue={settings.secondKmKobo / 100} />
        <Field label="Each extra kilometre" name="extraKm" type="number" min="1" defaultValue={settings.extraKmKobo / 100} />
        <Field label="Inter-town starting price" name="interTownStart" type="number" min="1" defaultValue={settings.interTownStartKobo / 100} />
        <label className="block font-semibold">Towns (one per line)
          <textarea name="towns" rows={5} defaultValue={settings.towns.join("\n")} className={select} />
        </label>
        <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Save rates and towns</button>
      </form>

      <div>
        <h2 className="text-xl font-bold">Same-town price check</h2>
        <ul>
          {Array.from({ length: 10 }, (_, i) => (
            <li key={i}>{i + 1} km: {naira(localFee(i + 1, settings))}</li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold">Town-to-town routes</h2>
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          run("pricing/routes", json("PUT", Object.fromEntries(new FormData(e.currentTarget))));
        }}>
          {(["from", "to"] as const).map((name) => (
            <label key={name} className="block font-semibold">{name === "from" ? "From" : "To"}
              <select name={name} required className={select}>
                <option value="">Choose a town</option>
                {settings.towns.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          ))}
          <Field label="Price (₦)" name="price" type="number" min="1" />
          <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Save route</button>
        </form>
        {routes.map((route) => (
          <p key={route._id} className="flex justify-between gap-3">
            <span>{route.from} to {route.to}: {naira(route.priceKobo)}</span>
            <button type="button" className="underline" onClick={() => {
              if (window.confirm("Delete this route?")) run(`pricing/routes/${route._id}`, { method: "DELETE" });
            }}>Delete</button>
          </p>
        ))}
      </div>
    </div>
  );
}