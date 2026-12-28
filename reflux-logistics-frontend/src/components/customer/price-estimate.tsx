"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";
import type { Pricing } from "@/lib/pricing";

export function PriceEstimate() {
  const [data, setData] = useState<Pricing | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("Loading prices…");

  useEffect(() => {
    apiFetch("pricing")
      .then((result) => { setData(result); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, []);

  const route = data?.routes.find((r) => r.from === from && r.to === to);
  let result = "";
  if (from && to) {
    if (from === to) result = `Same town: from ${naira(data!.settings.firstKmKobo)}. Exact distance pricing is coming.`;
    else result = route ? `Estimated delivery fee: ${naira(route.priceKobo)}` : "We don’t deliver on this route yet.";
  }

  return (
    <section className="mb-6 space-y-3">
      <h2 className="text-xl font-bold">Check a price</h2>
      {([["Pickup town", from, setFrom], ["Destination town", to, setTo]] as const).map(([label, value, set]) => (
        <label key={label} className="block font-semibold">{label}
          <select value={value} onChange={(e) => set(e.target.value)}
            className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
            <option value="">Choose a town</option>
            {data?.settings.towns.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      ))}
      <p role="status" className="font-semibold">{message || result}</p>
    </section>
  );
}