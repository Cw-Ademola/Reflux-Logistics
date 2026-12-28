"use client";

import { useState } from "react";
import { Field } from "@/components/field";

export function LocationPicker() {
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [message, setMessage] = useState("");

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

      <Field label="State" name="state" defaultValue="Osun" />
      <Field label="Town" name="town" />
      <Field label="Area or neighbourhood" name="area" />
      <Field label="Street address" name="street" />
      <Field label="Nearest landmark" name="landmark" />
      <Field label="Other details (optional)" name="details" required={false} />
    </div>
  );
}