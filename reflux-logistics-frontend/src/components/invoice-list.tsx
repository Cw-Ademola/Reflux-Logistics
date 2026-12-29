"use client";

import { useCallback, useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch, getUser, type Role } from "@/lib/api";
import { naira } from "@/lib/money";

type Invoice = {
  _id: string; number: string; partnerName: string; role: string; month: string; jobs: number;
  salesKobo: number; commissionKobo: number; paidKobo: number; status: string; dueDate?: string;
};
type Account = { bankName: string; accountNumber: string; accountName: string } | null;

const post = (body: object, method = "POST"): RequestInit =>
  ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const values = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};

function statusOf(i: Invoice) {
  if (i.status === "draft") return "Draft";
  if (i.paidKobo >= i.commissionKobo) return "Paid";
  if (i.dueDate && new Date(i.dueDate) < new Date()) return "Overdue";
  return i.paidKobo > 0 ? "Partly paid" : "Issued";
}

export function InvoiceList() {
  const [role, setRole] = useState<Role>();
  const [data, setData] = useState<{ invoices: Invoice[]; account: Account } | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch("invoices").then(setData), []);
  useEffect(() => {
    getUser().then((user) => setRole(user?.role));
    load().catch((err: Error) => setMessage(err.message));
  }, [load]);

  async function run(path: string, init: RequestInit, success: string) {
    setMessage("Saving…");
    try {
      const result = await apiFetch(path, init);
      await load();
      setMessage(result.created === undefined ? success : `${result.created} draft invoices created.`);
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  if (!data) return <p role="status">{message || "Loading…"}</p>;
  const isAdmin = role === "admin" || role === "super_admin";
  const owed = data.invoices.filter((i) => i.status === "issued")
    .reduce((sum, i) => sum + i.commissionKobo - i.paidKobo, 0);

  return (
    <div className="max-w-xl space-y-6">
      <p role="status" className="font-semibold">{message}</p>
      <p>Outstanding: <strong>{naira(owed)}</strong></p>

      {data.account && !isAdmin && (
        <div className="rounded-xl border border-orange p-4">
          <p>Pay Reflux here, using the invoice number as the reference:</p>
          <p>{data.account.bankName} · <strong className="select-all">{data.account.accountNumber}</strong></p>
          <p>{data.account.accountName}</p>
        </div>
      )}

      {role === "super_admin" && (
        <form key={data.account?.accountNumber} className="space-y-3"
          onSubmit={(e) => run("invoices/account", post(values(e), "PUT"), "Account saved.")}>
          <h2 className="text-xl font-bold">Reflux bank account</h2>
          <Field label="Bank name" name="bankName" defaultValue={data.account?.bankName} />
          <Field label="Account number" name="accountNumber" pattern="[0-9]{10}" defaultValue={data.account?.accountNumber} />
          <Field label="Account name" name="accountName" defaultValue={data.account?.accountName} />
          <button className="rounded-lg bg-orange px-4 py-2 font-semibold">Save account</button>
        </form>
      )}

      {isAdmin && (
        <form className="space-y-3" onSubmit={(e) => run("invoices/generate", post(values(e)), "")}>
          <h2 className="text-xl font-bold">Create invoices</h2>
          <Field label="Bill completed jobs up to the end of" name="month" type="month" />
          <button className="rounded-lg bg-orange px-4 py-2 font-semibold">Create drafts</button>
        </form>
      )}

      {data.invoices.length === 0 && <p>No invoices yet.</p>}
      {data.invoices.map((i) => (
        <section key={i._id} className="space-y-2 rounded-xl border border-line p-4">
          <h2 className="font-bold">{i.number} · {statusOf(i)}</h2>
          {isAdmin && <p>{i.partnerName} ({i.role === "driver" ? "driver" : "restaurant"})</p>}
          <p>{i.month}: {i.jobs} completed, worth {naira(i.salesKobo)}</p>
          <p>Commission: <strong>{naira(i.commissionKobo)}</strong>, paid {naira(i.paidKobo)}</p>
          {i.dueDate && <p>Due {new Date(i.dueDate).toLocaleDateString("en-NG")}</p>}
          {isAdmin && i.status === "draft" && (
            <button type="button" className="rounded-lg bg-orange px-4 py-2 font-semibold" onClick={() => {
              if (window.confirm(`Issue ${i.number}? It will be due in 7 days.`)) run(`invoices/${i._id}/issue`, { method: "POST" }, "Invoice issued.");
            }}>Issue</button>
          )}
          {isAdmin && i.status === "issued" && i.paidKobo < i.commissionKobo && (
            <form className="space-y-2" onSubmit={(e) => {
              const form = values(e);
              if (window.confirm(`Have you seen ₦${form.amount} in the Reflux bank account?`)) {
                run(`invoices/${i._id}/payments`, post(form), "Payment recorded.");
              }
            }}>
              <Field label="Amount received (₦)" name="amount" type="number" min="0.01" step="0.01" />
              <Field label="Bank transaction reference" name="reference" />
              <Field label="Date received" name="paidOn" type="date" />
              <button className="rounded-lg border border-navy px-4 py-2">Record payment</button>
            </form>
          )}
        </section>
      ))}
    </div>
  );
}