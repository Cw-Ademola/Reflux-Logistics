"use client";

import { useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

type Bank = { bankName: string; accountNumber: string; accountName: string };

export function PaymentPanel({ orderId, totalKobo, busy, onPaid }: {
  orderId: string; totalKobo: number; busy: boolean; onPaid: (senderName: string) => void;
}) {
  const [bank, setBank] = useState<Bank | null>(null);
  const [message, setMessage] = useState("Loading payment details…");

  useEffect(() => {
    apiFetch(`orders/${orderId}/payment`)
      .then((data) => { setBank(data); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, [orderId]);

  if (!bank) return <p role="status">{message}</p>;

  return (
    <form className="space-y-3 rounded-lg border border-orange p-3" onSubmit={(e) => {
      e.preventDefault();
      onPaid(String(new FormData(e.currentTarget).get("senderName")));
    }}>
      <p>Transfer exactly <strong>{naira(totalKobo)}</strong> to:</p>
      <div>
        <p>{bank.bankName}</p>
        <p className="select-all text-lg font-bold">{bank.accountNumber}</p>
        <p>{bank.accountName}</p>
      </div>
      <Field label="Name on the account you paid from" name="senderName" />
      <button disabled={busy} className="rounded-lg bg-orange px-4 py-2 font-semibold">I’ve paid</button>
    </form>
  );
}