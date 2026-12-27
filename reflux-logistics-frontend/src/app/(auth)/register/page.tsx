"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/field";
import { home, signIn } from "@/lib/api";

const types = { customer: "Customer", driver: "Driver", restaurant: "Restaurant" };
type AccountType = keyof typeof types;

export default function Register() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountType>("customer");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirm, ...data } = Object.fromEntries(new FormData(e.currentTarget));
    if (data.password !== confirm) return setMessage("The passwords don’t match. Type them again.");

    setBusy(true);
    setMessage("");
    try {
      const user = await signIn("register", { ...data, accountType });
      router.replace(home[user.role]);
    } catch (err) {
      setMessage((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-extrabold">Create account</h1>

      <div role="group" aria-label="Account type" className="mb-6 grid grid-cols-3 gap-2">
        {(Object.keys(types) as AccountType[]).map((key) => (
          <button key={key} type="button" aria-pressed={accountType === key}
            onClick={() => { setAccountType(key); setMessage(""); }}
            className={`rounded-lg border border-navy py-2 ${accountType === key ? "bg-navy text-white" : ""}`}>
            {types[key]}
          </button>
        ))}
      </div>

      {accountType !== "customer" && (
        <p className="mb-4">Create your account first. Document upload is coming next, and approval needs your documents.</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={accountType === "restaurant" ? "Owner’s full name" : "Full name"} name="fullName" autoComplete="name" />
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" />
        <Field label="Password (at least 8 characters)" name="password" type="password" minLength={8} autoComplete="new-password" />
        <Field label="Confirm password" name="confirm" type="password" minLength={8} autoComplete="new-password" />
        <label className="flex gap-2">
          <input type="checkbox" required />
          <span>I agree to the <Link href="/terms" target="_blank" className="underline">Terms</Link> and <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link></span>
        </label>
        <button disabled={busy} className="w-full rounded-lg bg-orange py-3 font-semibold disabled:opacity-60">
          {busy ? "Creating account…" : "Create account"}
        </button>
        <p role="alert">{message}</p>
      </form>
      <p>Already registered? <Link href="/login" className="underline">Log in</Link></p>
    </div>
  );
}