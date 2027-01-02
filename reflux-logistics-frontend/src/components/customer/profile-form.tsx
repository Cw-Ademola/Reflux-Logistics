"use client";

import { useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";

type Profile = { fullName: string; email: string; phone: string };

export function ProfileForm() {
  const [user, setUser] = useState<Profile | null>(null);
  const [message, setMessage] = useState("Loading…");

  useEffect(() => {
    apiFetch("me")
      .then((data) => { setUser(data.user); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, []);

  if (!user) return <p role="status">{message}</p>;

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await apiFetch("me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      setMessage("Profile saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <form onSubmit={save} className="max-w-md space-y-4">
      <p>Email: {user.email}</p>
      <Field label="Full name" name="fullName" autoComplete="name" defaultValue={user.fullName} />
      <Field label="Phone number" name="phone" type="tel" autoComplete="tel"
        defaultValue={user.phone.replace("+234", "0")} />
      <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Save profile</button>
      <p role="status">{message}</p>
    </form>
  );
}