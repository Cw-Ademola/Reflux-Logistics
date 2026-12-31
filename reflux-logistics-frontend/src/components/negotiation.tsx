"use client";

import { naira } from "@/lib/money";

export type Negotiation = {
  offers: { by: "driver" | "customer"; kobo: number }[];
  minKobo: number; maxKobo: number; myTurn: boolean; offersLeft: number;
};

export function NegotiationPanel({ data, side, busy, onCounter, onAccept }: {
  data: Negotiation; side: "driver" | "customer"; busy: boolean;
  onCounter: (amount: number) => void; onAccept: () => void;
}) {
  const last = data.offers.at(-1);

  return (
    <div className="space-y-2 rounded-lg border border-line p-3">
      <ul>
        {data.offers.map((offer, i) => (
          <li key={i}>{offer.by === side ? "You" : offer.by === "driver" ? "Driver" : "Customer"}: {naira(offer.kobo)}</li>
        ))}
      </ul>
      {!data.myTurn && <p>Waiting for a reply.</p>}
      {data.myTurn && last && (
        <button type="button" disabled={busy} onClick={onAccept} className="rounded-lg bg-orange px-4 py-2 font-semibold">
          Accept {naira(last.kobo)}
        </button>
      )}
      {data.myTurn && data.offersLeft > 0 && (
        <form className="flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          onCounter(Number(new FormData(e.currentTarget).get("amount")));
        }}>
          <input name="amount" type="number" required min={data.minKobo / 100} max={data.maxKobo / 100}
            aria-label="Your price in naira" placeholder={`${data.minKobo / 100} to ${data.maxKobo / 100}`}
            className="min-w-0 flex-1 rounded-lg border border-navy/40 p-2" />
          <button disabled={busy} className="rounded-lg border border-navy px-4">Offer this price</button>
        </form>
      )}
      {data.myTurn && <p>Offers left: {data.offersLeft}. Reply within 2 minutes.</p>}
    </div>
  );
}