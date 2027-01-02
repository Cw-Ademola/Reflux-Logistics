"use client";

import { useCallback, useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";

export type SavedAddress = {
  _id: string; label: string; state: string; town: string; area: string; street: string; landmark: string;
};

export function AddressForm() {
  const [list, setList] = useState<SavedAddress[]>([]);
  const [towns, setTowns] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch("addresses").then((data) => setList(data.addresses)), []);
  useEffect(() => {
    load().catch((err: Error) => setMessage(err.message));
    apiFetch("pricing").then((data) => setTowns(data.settings.towns)).catch((err: Error) => setMessage(err.message));
  }, [load]);

  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action();
      await load();
      setMessage(success);
      return true;
    } catch (err) {
      setMessage((err as Error).message);
      return false;
    }
  }

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = JSON.stringify(Object.fromEntries(new FormData(form)));
    const saved = await run(() => apiFetch("addresses", {
      method: "POST", headers: { "Content-Type": "application/json" }, body,
    }), "Address saved.");
    if (saved) form.reset();
  }

  return (
    <div className="max-w-md space-y-6">
      {list.map((a) => (
        <section key={a._id} className="rounded-xl border border-line p-4">
          <h2 className="font-bold">{a.label}</h2>
          <p>{a.street}, {a.area}, {a.town}, {a.state}</p>
          <p>Near {a.landmark}</p>
          <button type="button" className="underline" onClick={() => {
            if (window.confirm(`Delete ${a.label}?`)) run(() => apiFetch(`addresses/${a._id}`, { method: "DELETE" }), "Address deleted.");
          }}>Delete</button>
        </section>
      ))}

      <form onSubmit={add} className="space-y-4">
        <h2 className="text-xl font-bold">Add an address</h2>
        <Field label="Name for this address" name="label" placeholder="Home or office" />
        <Field label="State" name="state" defaultValue="Osun" />
        <label className="block font-semibold">Town
          <select name="town" required className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
            <option value="">Choose a town</option>
            {towns.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <Field label="Area or neighbourhood" name="area" />
        <Field label="Street address" name="street" />
        <Field label="Nearest landmark" name="landmark" />
        <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Save address</button>
        <p role="status">{message}</p>
      </form>
    </div>
  );
}