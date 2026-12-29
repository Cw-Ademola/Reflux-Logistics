"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export function MyTown({ driver = false }: { driver?: boolean }) {
  const [me, setMe] = useState<{ town: string; online: boolean; towns: string[] } | null>(null);
  const [town, setTown] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch("delivery/me")
    .then((data) => { setMe(data); setTown(data.town); })
    .catch((err: Error) => setMessage(err.message)), []);
  useEffect(() => { load(); }, [load]);

  async function save(online: boolean) {
    try {
      await apiFetch("delivery/me", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ town, online }),
      });
      await load();
      setMessage("Saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <div className="mb-6 max-w-md space-y-3 rounded-xl border border-line p-4">
      {driver && <h2 className="text-xl font-bold">You’re {me?.online ? "online" : "offline"}</h2>}
      <label className="block font-semibold">{driver ? "Town you’re working in" : "Restaurant town"}
        <select value={town} onChange={(e) => setTown(e.target.value)}
          className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
          <option value="">Choose a town</option>
          {me?.towns.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <button type="button" disabled={!town} className="rounded-lg bg-orange px-4 py-2 font-semibold disabled:opacity-60"
        onClick={() => save(driver && !me?.online)}>
        {driver ? (me?.online ? "Go offline" : "Go online") : "Save town"}
      </button>
      <p role="status">{message}</p>
    </div>
  );
}