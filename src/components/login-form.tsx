"use client";

import { useState } from "react";
import { Field } from "@/components/field";
import Link from "next/dist/client/link";

export function LoginForm({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-extrabold">{title}</h1>
      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        setMessage("Login isn’t connected yet. Nothing was sent or saved.");
      }}>
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        <button className="w-full rounded-lg bg-orange py-3 font-semibold">Log in</button>
        <p role="status">{message}</p>
        <Link href="/forgot-password" className="underline">Forgot password?</Link>
      </form>
    </div>
  );
}