"use client";

import { useState } from "react";

export function PreviewForm({ button, children }: { button: string; children: React.ReactNode }) {
  const [message, setMessage] = useState("");

  return (
    <form className="max-w-md space-y-4" onChange={() => setMessage("")}
      onSubmit={(e) => {
        e.preventDefault();
        setMessage("Your form is complete. It isn’t connected yet, so nothing was sent or saved.");
      }}>
      {children}
      <button className="rounded-lg bg-orange px-5 py-3 font-semibold">{button}</button>
      <p role="status">{message}</p>
    </form>
  );
}