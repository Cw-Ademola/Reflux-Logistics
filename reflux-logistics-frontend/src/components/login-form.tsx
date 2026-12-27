"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/field";
import { home, signIn } from "@/lib/api";

export function LoginForm({ title }: { title: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setMessage("");
    try {
      const user = await signIn("login", data);
      router.replace(home[user.role]);
    } catch (err) {
      setMessage((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-extrabold">{title}</h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        <button disabled={busy} className="w-full rounded-lg bg-orange py-3 font-semibold disabled:opacity-60">
          {busy ? "Logging in…" : "Log in"}
        </button>
        <p role="alert">{message}</p>
      </form>
      <Link href="/forgot-password" className="underline">Forgot password?</Link>
    </div>
  );
}