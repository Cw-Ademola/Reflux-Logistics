"use client";

import { useCallback, useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";

type Ticket = {
  _id: string; userName: string; phone: string; role: string; subject: string; status: string;
  messages: { from: "user" | "admin"; text: string; at: string }[];
};

const box = "mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal";

export function SupportCenter({ admin = false }: { admin?: boolean }) {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => apiFetch("support")
    .then((data) => setTickets(data.tickets))
    .catch((err: Error) => setMessage(err.message)), []);
  useEffect(() => { load(); }, [load]);

  async function send(path: string, body: object, success: string) {
    setBusy(true);
    try {
      await apiFetch(path, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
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

  async function submit(e: React.FormEvent<HTMLFormElement>, path: string, success: string) {
    e.preventDefault();
    const form = e.currentTarget;
    if (await send(path, Object.fromEntries(new FormData(form)), success)) form.reset();
  }

  return (
    <div className="max-w-xl space-y-6">
      <p role="status" className="font-semibold">{message}</p>

      {!admin && (
        <form className="space-y-4" onSubmit={(e) => submit(e, "support", "Message sent.")}>
          <Field label="Subject" name="subject" />
          <label className="block font-semibold">What happened?
            <textarea name="message" required minLength={5} maxLength={2000} rows={4} className={box} />
          </label>
          <button disabled={busy} className="rounded-lg bg-orange px-5 py-3 font-semibold">Send message</button>
        </form>
      )}

      {tickets?.length === 0 && <p>No messages yet.</p>}
      {tickets?.map((ticket) => (
        <section key={ticket._id} className="space-y-3 rounded-xl border border-line p-4">
          <h2 className="font-bold">{ticket.subject} · {ticket.status}</h2>
          {admin && <p>{ticket.userName} ({ticket.role.replace("_owner", "")}) · {ticket.phone}</p>}
          {ticket.messages.map((m, i) => (
            <p key={i} className="whitespace-pre-wrap break-words">
              <span className="font-semibold">
                {m.from === "admin" ? "Reflux" : admin ? ticket.userName : "You"}:
              </span> {m.text}
            </p>
          ))}
          <form className="space-y-2" onSubmit={(e) => submit(e, `support/${ticket._id}/reply`, "Reply sent.")}>
            <textarea name="text" required minLength={5} maxLength={2000} rows={2} aria-label="Your reply"
              placeholder="Write a reply" className={box} />
            <button disabled={busy} className="rounded-lg border border-navy px-4 py-2">Reply</button>
          </form>
          {admin && ticket.status === "open" && (
            <button type="button" disabled={busy} className="underline"
              onClick={() => send(`support/${ticket._id}/resolve`, {}, "Marked as resolved.")}>
              Mark resolved
            </button>
          )}
        </section>
      ))}
    </div>
  );
}