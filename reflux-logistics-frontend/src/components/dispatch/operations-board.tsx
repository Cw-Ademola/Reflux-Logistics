"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

type Job = {
  id: string; status: string; town: string; feeKobo: number; paidReported: boolean; stuck: boolean;
  title: string; pickup: string; dropoff: string;
  contacts: { label: string; phone: string }[]; driver?: { name: string; phone: string };
};
type Driver = { id: string; name: string; phone: string; town: string; busy: boolean };
type View = "all" | "waiting" | "active" | "stuck" | "drivers";

export function OperationsBoard({ view = "all" }: { view?: View }) {
  const [data, setData] = useState<{ jobs: Job[]; drivers: Driver[] } | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch("operations")
    .then(setData)
    .catch((err: Error) => setMessage(err.message)), []);
  useEffect(() => {
    load();
    const timer = window.setInterval(load, 10000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function act(jobId: string, body: object) {
    try {
      await apiFetch(`operations/${jobId}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      setMessage("Done.");
    } catch (err) {
      setMessage((err as Error).message);
    }
    await load();
  }

  if (!data) return <p role="status">{message || "Loading…"}</p>;

  if (view === "drivers") {
    return (
      <div className="space-y-2">
        {data.drivers.length === 0 && <p>No drivers are online.</p>}
        {data.drivers.map((d) => (
          <p key={d.id}>{d.name} · {d.phone} · {d.town} · {d.busy ? "On a job" : "Free"}</p>
        ))}
      </div>
    );
  }

  const jobs = data.jobs.filter((job) =>
    view === "all" || (view === "waiting" && job.status === "searching")
    || (view === "active" && job.status !== "searching") || (view === "stuck" && job.stuck));

  return (
    <div className="max-w-xl space-y-4">
      <p role="status" className="font-semibold">{message}</p>
      {jobs.length === 0 && <p>Nothing here right now.</p>}
      {jobs.map((job) => (
        <section key={job.id} className="space-y-2 rounded-xl border border-line p-4">
          <h2 className="font-bold">{job.title} · {naira(job.feeKobo)}</h2>
          <p>{job.status.replaceAll("_", " ")} · {job.town}{job.stuck && " · No change for 10 minutes"}</p>
          <p>From: {job.pickup}</p>
          <p>To: {job.dropoff}</p>
          {job.contacts.map((c) => <p key={c.label}>{c.label}: {c.phone}</p>)}
          {job.driver && <p>Driver: {job.driver.name}, {job.driver.phone}</p>}
          {job.paidReported && <p>Payment reported.</p>}

          {job.status === "searching" && (
            <form className="flex gap-2" onSubmit={(e) => {
              e.preventDefault();
              act(job.id, { action: "assign", driverId: new FormData(e.currentTarget).get("driverId") });
            }}>
              <select name="driverId" required aria-label="Driver" className="min-w-0 flex-1 rounded-lg border border-navy/40 p-2">
                <option value="">Choose a driver</option>
                {data.drivers.filter((d) => d.town === job.town && !d.busy).map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <button className="rounded-lg bg-orange px-4 font-semibold">Offer job</button>
            </form>
          )}

          {["searching", "offered", "negotiating", "accepted", "at_pickup"].includes(job.status) && !job.paidReported && (
            <div className="flex gap-4">
              {job.status !== "searching" && (
                <button type="button" className="underline" onClick={() => {
                  if (window.confirm("Take this job from the driver?")) act(job.id, { action: "reassign" });
                }}>Find another driver</button>
              )}
              <button type="button" className="underline" onClick={() => {
                if (window.confirm("Cancel this delivery?")) act(job.id, { action: "cancel" });
              }}>Cancel delivery</button>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}