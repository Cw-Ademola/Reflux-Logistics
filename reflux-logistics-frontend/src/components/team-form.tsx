"use client";

import { useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";

export function TeamForm() {
  const [message, setMessage] = useState("");

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await apiFetch("admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      setMessage("Staff account created.");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <form onSubmit={create} className="max-w-md space-y-4">
      <p>Only the super admin can create staff accounts.</p>
      <Field label="Full name" name="fullName" />
      <Field label="Work email" name="email" type="email" />
      <Field label="Phone number" name="phone" type="tel" />
      <Field label="Starting password (12+ characters)" name="password" type="password" minLength={12} autoComplete="new-password" />
      <label className="block font-semibold">Role
        <select name="role" className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
          <option value="dispatcher">Dispatcher</option>
          <option value="admin">Administrator</option>
        </select>
      </label>
      <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Create staff account</button>
      <p role="status">{message}</p>
    </form>
  );
}