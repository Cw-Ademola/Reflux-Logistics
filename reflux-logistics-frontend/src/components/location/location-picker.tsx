"use client";

import { useEffect, useState } from "react";
import type { SavedAddress } from "@/components/customer/address-form";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";
import { naira } from "@/lib/money";

// fees lists the towns this restaurant delivers to, with each price.
export function LocationPicker({ fees }: { fees: Record<string, number> }) {
  const [saved, setSaved] = useState<SavedAddress[]>([]);
  const [chosen, setChosen] = useState<SavedAddress | null>(null);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [town, setTown] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiFetch("addresses").then((data) => setSaved(data.addresses)).catch((err: Error) => setMessage(err.message));
  }, []);

  function choose(id: string) {
    const address = saved.find((a) => a._id === id) ?? null;
    setChosen(address);
    setPin(null);
    setTown(address && address.town in fees ? address.town : "");
    setMessage(address && !(address.town in fees) ? `This restaurant doesn’t deliver to ${address.town}.` : "");
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) return setMessage("Your browser can’t share location. Type the address instead.");
    setMessage("Finding you…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPin({ lat: coords.latitude, lng: coords.longitude });
        setMessage(`Location saved, accurate to about ${Math.round(coords.accuracy)} m. Please type the address too.`);
      },
      () => setMessage("We couldn’t get your location. Type the address instead."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="space-y-4">
      {saved.length > 0 && (
        <label className="block font-semibold">Use a saved address
          <select onChange={(e) => choose(e.target.value)}
            className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
            <option value="">Type a new one</option>
            {saved.map((a) => <option key={a._id} value={a._id}>{a.label}</option>)}
          </select>
        </label>
      )}

      <button type="button" onClick={useCurrentLocation} className="rounded-lg border border-navy px-4 py-2 font-semibold">
        Use my current location
      </button>
      <p role="status">{message}</p>
      {pin && (
        <>
          <input type="hidden" name="lat" value={pin.lat} />
          <input type="hidden" name="lng" value={pin.lng} />
          <button type="button" onClick={() => { setPin(null); setMessage(""); }} className="underline">
            Remove my location
          </button>
        </>
      )}

      {/* The key refills the boxes when a different saved address is picked. */}
      <div key={chosen?._id ?? "new"} className="space-y-4">
        <Field label="State" name="state" defaultValue={chosen?.state ?? "Osun"} />
        <label className="block font-semibold">Town
          <select name="town" required value={town} onChange={(e) => setTown(e.target.value)}
            className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
            <option value="">Choose a town</option>
            {Object.keys(fees).map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        {town && <p className="font-semibold">Delivery fee: {naira(fees[town])}, paid to the driver at pickup.</p>}
        <Field label="Area or neighbourhood" name="area" defaultValue={chosen?.area} />
        <Field label="Street address" name="street" defaultValue={chosen?.street} />
        <Field label="Nearest landmark" name="landmark" defaultValue={chosen?.landmark} />
        <Field label="Other details (optional)" name="details" required={false} />
      </div>
    </div>
  );
}