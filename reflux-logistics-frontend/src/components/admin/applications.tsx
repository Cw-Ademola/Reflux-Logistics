"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Application = { id: string; fullName: string; email: string; phone: string; role: string; documents: string[]; details: Record<string, string> | null };

export function Applications() {
  const [list, setList] = useState<Application[] | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiFetch("admin/applications")
      .then((data) => setList(data.applications))
      .catch((err: Error) => setMessage(err.message));
  }, []);

  async function view(id: string, type: string) {
    // Open the tab during the click, or the browser blocks it.
    const tab = window.open("", "_blank");
    try {
      const { url } = await apiFetch(`admin/applications/${id}/documents/${type}`);
      if (tab) { tab.opener = null; tab.location.href = url; }
    } catch (err) {
      tab?.close();
      setMessage((err as Error).message);
    }
  }

  async function decide(person: Application, decision: "approve" | "reject", reason?: string) {
    if (!window.confirm(`Do you want to ${decision} ${person.fullName}?`)) return;
    try {
      await apiFetch(`admin/applications/${person.id}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reason }),
      });
      setList((items) => items?.filter((item) => item.id !== person.id) ?? null);
      setMessage(`${person.fullName}: ${decision === "approve" ? "approved" : "rejected"}.`);
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <p role="status">{message}</p>
      {list?.length === 0 && <p>No applications are waiting.</p>}
      {list?.map((person) => (
        <section key={person.id} className="space-y-3 rounded-xl border border-line p-5">
          <h2 className="text-xl font-bold">{person.fullName}</h2>
          <p>{person.role === "driver" ? "Driver" : "Restaurant"} · {person.email} · {person.phone}</p>
          <div className="flex flex-wrap gap-3">
                      {person.details ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
              {Object.entries(person.details).map(([name, value]) => (
                <div key={name}>
                  <dt className="font-semibold capitalize">{name.replace(/([A-Z])/g, " $1")}</dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
            </dl>
          ) : <p>Profile not filled in yet.</p>}
            {person.documents.length === 0 && <p>No documents uploaded yet.</p>}
            {person.documents.map((type) => (
              <button key={type} type="button" onClick={() => view(person.id, type)} className="underline">
                View {type.replaceAll("_", " ")}
              </button>
            ))}
          </div>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => {
            e.preventDefault();
            decide(person, "reject", String(new FormData(e.currentTarget).get("reason")));
          }}>
            <input name="reason" required minLength={5} aria-label="Reason for rejection"
              placeholder="Reason for rejection" className="flex-1 rounded-lg border border-navy/40 p-2" />
            <button className="rounded-lg border border-navy px-4">Reject</button>
          </form>
          <button type="button" onClick={() => decide(person, "approve")}
            className="rounded-lg bg-orange px-5 py-2 font-semibold">Approve</button>
        </section>
      ))}
    </div>
  );
}