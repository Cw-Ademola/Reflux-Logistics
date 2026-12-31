"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export function Overview() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("Loading…");

  useEffect(() => {
    apiFetch("admin/overview")
      .then((data) => { setCounts(data.counts); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, []);

  return (
    <>
      <p role="status">{message}</p>
      <dl className="grid max-w-2xl grid-cols-2 gap-4 md:grid-cols-3">
        {Object.entries(counts).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-line p-4">
            <dt>{label}</dt>
            <dd className="font-display text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}