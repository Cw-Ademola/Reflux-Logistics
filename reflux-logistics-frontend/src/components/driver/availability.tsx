"use client";

import { useState } from "react";

export function Availability() {
  const [online, setOnline] = useState(false);

  return (
    <div className="max-w-md space-y-4 rounded-2xl border border-line p-6">
      <h2 className="text-xl font-bold">You’re {online ? "online" : "offline"}</h2>
      <p>Preview only. Job offers and location sharing aren’t connected yet.</p>
      <button type="button" aria-pressed={online} onClick={() => setOnline(!online)}
        className="rounded-lg bg-orange px-5 py-3 font-semibold text-navy">
        {online ? "Go offline" : "Go online"}
      </button>
    </div>
  );
}