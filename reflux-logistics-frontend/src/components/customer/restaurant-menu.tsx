"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Item = { _id: string; name: string; category: string; description: string; priceKobo: number; imageUrl: string };

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });

export function RestaurantMenu({ restaurantId }: { restaurantId: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [message, setMessage] = useState("Loading menu…");

  useEffect(() => {
    apiFetch(`restaurants/${restaurantId}/menu`)
      .then((data) => { setItems(data.items); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, [restaurantId]);

  return (
    <div className="space-y-3">
      <p role="status">{message}</p>
      {items?.length === 0 && <p>This restaurant has no items available yet.</p>}
      {items?.map((item) => (
        <article key={item._id} className="flex gap-3">
          <Image src={item.imageUrl} alt={item.name} width={96} height={96} unoptimized
            className="size-24 shrink-0 rounded-lg object-cover" />
          <div>
            <h3 className="font-bold">{item.name}</h3>
            <p>{item.description}</p>
            <p className="font-semibold">{naira.format(item.priceKobo / 100)}</p>
          </div>
        </article>
      ))}
    </div>
  );
}