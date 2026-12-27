"use client";

import { useId, useState } from "react";

export function Field({ label, name, type = "text", ...props }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}</label>
      <div className="mt-1 flex gap-2">
        <input id={id} name={name} required {...props} type={isPassword && show ? "text" : type}
          className="w-full min-w-0 rounded-lg border border-navy/40 px-3 py-3" />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} aria-label={`${show ? "Hide" : "Show"} ${label}`}
            className="rounded-lg border border-navy/40 px-3">
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
}