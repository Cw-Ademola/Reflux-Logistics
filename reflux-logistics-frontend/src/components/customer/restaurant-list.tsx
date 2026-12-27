"use client";

import { useEffect, useState } from "react";
import { RestaurantMenu } from "@/components/customer/restaurant-menu";
import { apiFetch } from "@/lib/api";

type Restaurant = Record<"id" | "restaurantName" | "address" | "landmark" | "areas" | "days" | "opens" | "closes", string>;

export function RestaurantList() {
  const [list, setList] = useState<Restaurant[] | null>(null);
  const [openId, setOpenId] = useState("");
  const [message, setMessage] = useState("Loading restaurants…");

  useEffect(() => {
    apiFetch("restaurants")
      .then((data) => { setList(data.restaurants); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, []);

  return (
    <div className="space-y-4">
      <p role="status">{message}</p>
      {list?.length === 0 && <p>No restaurants are available yet.</p>}
      {list?.map((r) => (
        <section key={r.id} className="space-y-2 rounded-xl border border-line p-4">
          <h2 className="text-xl font-bold">{r.restaurantName}</h2>
          <p>{r.address}, near {r.landmark}</p>
          <p>Delivers to: {r.areas}</p>
          <p>{r.days}, {r.opens} to {r.closes}</p>
          <button type="button" aria-expanded={openId === r.id} className="font-semibold underline"
            onClick={() => setOpenId(openId === r.id ? "" : r.id)}>
            {openId === r.id ? "Hide menu" : "View menu"}
          </button>
          {openId === r.id && <RestaurantMenu restaurantId={r.id} />}
        </section>
      ))}
    </div>
  );
}