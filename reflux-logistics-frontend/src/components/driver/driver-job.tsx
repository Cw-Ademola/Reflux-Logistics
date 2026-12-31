"use client";

import { useCallback, useEffect, useState } from "react";
import { NegotiationPanel, type Negotiation } from "@/components/negotiation";
import { MyTown } from "@/components/my-town";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

type Job = {
  id: string; status: string; feeKobo: number; paidReported: boolean;
  title: string; pickup: string; dropoff: string; contacts: { label: string; phone: string }[];
  negotiation: Negotiation | null;
};

export function DriverJob() {
  const [job, setJob] = useState<Job | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => apiFetch("delivery/job")
    .then((data) => setJob(data.job))
    .catch((err: Error) => setMessage(err.message)), []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function act(action: string, extra: object = {}) {
    setBusy(true);
    setMessage("");
    try {
      await apiFetch(`delivery/job/${job!.id}/action`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }),
      });
      if (action === "delivered") setMessage("Delivery complete.");
    } catch (err) {
      setMessage((err as Error).message);
    }
    await load();
    setBusy(false);
  }

  const button = (action: string, label: string) => (
    <button type="button" disabled={busy} onClick={() => act(action)}
      className="rounded-lg bg-orange px-4 py-2 font-semibold">{label}</button>
  );

  return (
    <div>
      <MyTown driver />
      <p role="status" className="mb-3 font-semibold">{message}</p>
      {!job && <p>No job offer right now. Stay online and keep this page open.</p>}
      {job && (
        <section className="max-w-md space-y-3 rounded-xl border border-orange p-4">
          <h2 className="text-xl font-bold">
            {job.status === "offered" ? "New job offer" : job.status === "negotiating" ? "Agreeing a price" : "Your job"}
          </h2>
          <p>Delivery fee: <strong>{naira(job.feeKobo)}</strong></p>
          <p className="font-semibold">{job.title}</p>
          <p>Pick up: {job.pickup}</p>
          <p>Deliver to: {job.dropoff}</p>
          {job.contacts.map((c) => (
            <p key={c.label}>{c.label} · <a className="underline" href={`tel:${c.phone}`}>{c.phone}</a></p>
          ))}
          {job.status === "offered" && <div className="flex gap-3">{button("accept", "Accept")}{button("reject", "Reject")}</div>}
          {job.negotiation && ["offered", "negotiating"].includes(job.status) && (
            <NegotiationPanel data={job.negotiation} side="driver" busy={busy}
              onCounter={(amount) => act("counter", { amount })} onAccept={() => act("accept")} />
          )}
          {job.status === "negotiating" && button("reject", "Decline this job")}
          {job.status === "accepted" && button("arrived", "I’m at the pickup")}
          {job.status === "at_pickup" && (
            <>
              <p>{job.paidReported ? "They say they’ve paid. Check your bank." : "Waiting for the customer to pay you."}</p>
              {job.paidReported && button("payment_received", "Money received")}
            </>
          )}
          {job.status === "paid" && button("collected", "I’ve collected it")}
          {job.status === "collected" && (
            <form className="flex gap-2" onSubmit={(e) => {
              e.preventDefault();
              act("delivered", { code: new FormData(e.currentTarget).get("code") });
            }}>
              <input name="code" required inputMode="numeric" pattern="[0-9]{4}" aria-label="Delivery code"
                placeholder="4-digit code" className="min-w-0 flex-1 rounded-lg border border-navy/40 p-2" />
              <button disabled={busy} className="rounded-lg bg-orange px-4 font-semibold">Complete</button>
            </form>
          )}
          {["accepted", "at_pickup"].includes(job.status) && (
            <button type="button" disabled={busy} className="underline" onClick={() => {
              if (window.confirm("Give up this job? Don’t if you’ve been paid.")) act("give_up");
            }}>Give up job</button>
          )}
        </section>
      )}
    </div>
  );
}