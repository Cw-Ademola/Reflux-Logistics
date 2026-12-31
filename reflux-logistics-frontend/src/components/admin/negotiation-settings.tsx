"use client";

import { useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";

type Rules = { negotiationEnabled: boolean; belowPercent: number; abovePercent: number };

export function NegotiationSettings() {
  const [rules, setRules] = useState<Rules | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiFetch("pricing").then((data) => setRules(data.settings)).catch((err: Error) => setMessage(err.message));
  }, []);

  if (!rules) return <p role="status">{message}</p>;

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await apiFetch("pricing/negotiation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          negotiationEnabled: form.has("negotiationEnabled"),
          belowPercent: form.get("belowPercent"), abovePercent: form.get("abovePercent"),
        }),
      });
      setMessage("Saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <form onSubmit={save} className="mt-10 max-w-md space-y-4">
      <h2 className="text-xl font-bold">Parcel price negotiation</h2>
      <label className="flex gap-2">
        <input type="checkbox" name="negotiationEnabled" defaultChecked={rules.negotiationEnabled} />
        Allow negotiation
      </label>
      <Field label="Lowest offer: percent below estimate" name="belowPercent" type="number" min="0" max="50" defaultValue={rules.belowPercent} />
      <Field label="Highest offer: percent above estimate" name="abovePercent" type="number" min="0" max="100" defaultValue={rules.abovePercent} />
      <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Save negotiation rules</button>
      <p role="status">{message}</p>
    </form>
  );
}