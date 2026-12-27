"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Checkout, type Cart } from "@/components/customer/checkout";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

type Item = { _id: string; name: string; category: string; description: string; priceKobo: number; imageUrl: string };

export function RestaurantMenu({ restaurantId }: { restaurantId: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [message, setMessage] = useState("Loading menu…");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [cart, setCart] = useState<Cart | null>(null);

  const chosen = (items ?? []).filter((item) => quantities[item._id]);
  const total = chosen.reduce((sum, item) => sum + item.priceKobo * quantities[item._id], 0);

  function change(itemId: string, by: number) {
    setQuantities((old) => ({ ...old, [itemId]: Math.min(20, Math.max(0, (old[itemId] ?? 0) + by)) }));
    setCart(null);
  }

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
            <p className="font-semibold">{naira(item.priceKobo)}</p>
            <div className="mt-1 flex items-center gap-3">
              <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => change(item._id, -1)}
                className="size-9 rounded-lg border border-navy">−</button>
              <span>{quantities[item._id] ?? 0}</span>
              <button type="button" aria-label={`Add one ${item.name}`} onClick={() => change(item._id, 1)}
                className="size-9 rounded-lg border border-navy">+</button>
            </div>
          </div>
        </article>
      ))}
      {chosen.length > 0 && !cart && (
        <button type="button" className="rounded-lg bg-orange px-5 py-3 font-semibold"
          onClick={() => setCart({ restaurantId, items: chosen.map((i) => ({ id: i._id, quantity: quantities[i._id] })) })}>
          Checkout · {naira(total)}
        </button>
      )}
      {cart && <Checkout cart={cart} />}
    </div>
  );
}