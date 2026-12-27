"use client";

import { useState } from "react";
import { Field } from "@/components/field";

export function TeamForm() {
  const [message, setMessage] = useState("");

  return (
    <form className="max-w-md space-y-4" onSubmit={(e) => {
      e.preventDefault();
      setMessage("Staff accounts aren’t connected yet. No account was created.");
    }}>
      <Field label="Full name" name="fullName" />
      <Field label="Work email" name="email" type="email" />
      <Field label="Phone number" name="phone" type="tel" />
      <label className="block font-semibold">Role
        <select name="role" className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
          <option>Dispatcher</option>
          <option>Administrator</option>
        </select>
      </label>
      <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Create staff account</button>
      <p role="status">{message}</p>
    </form>
  );
}