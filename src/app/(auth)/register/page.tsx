"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/field";
import { FileField } from "@/components/file-field";

const roles = { customer: "Customer", driver: "Driver", restaurant: "Restaurant" };
type Role = keyof typeof roles;
const images = "image/jpeg,image/png";

function Bank() {
  return (
    <>
      <h2 className="pt-4 text-xl font-bold">Bank details</h2>
      <Field label="Bank name" name="bankName" />
      <Field label="Account number (10 digits)" name="accountNumber" inputMode="numeric" pattern="[0-9]{10}" />
      <Field label="Account name" name="accountName" />
    </>
  );
}

export default function Register() {
  const [role, setRole] = useState<Role>("customer");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setMessage(data.get("password") === data.get("confirm")
      ? "Your form is complete. Accounts aren’t connected yet, so nothing was sent or saved."
      : "The passwords don’t match. Type them again.");
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-extrabold">Create account</h1>

      <div role="group" aria-label="Account type" className="mb-6 grid grid-cols-3 gap-2">
        {(Object.keys(roles) as Role[]).map((key) => (
          <button key={key} type="button" aria-pressed={role === key}
            onClick={() => { setRole(key); setMessage(""); }}
            className={`rounded-lg border border-navy py-2 ${role === key ? "bg-navy text-white" : ""}`}>
            {roles[key]}
          </button>
        ))}
      </div>

      <form key={role} onSubmit={handleSubmit} className="space-y-4">
        <Field label={role === "restaurant" ? "Owner’s full name" : "Full name"} name="fullName" autoComplete="name" />
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel"
          pattern="(\+234|0)[789][01][0-9]{8}" title="For example 08012345678" />

        {role === "driver" && (
          <>
            <Field label="Residential address" name="address" />
            <FileField label="Profile photo" name="photo" accept={images} />
            <FileField label="Government-issued ID" name="governmentId" />
            <FileField label="Driver’s licence" name="licence" />
            <h2 className="pt-4 text-xl font-bold">Vehicle</h2>
            <Field label="Vehicle type" name="vehicleType" placeholder="Motorcycle or car" />
            <Field label="Make, model and colour" name="vehicleDetails" />
            <Field label="Plate number" name="plate" />
            <FileField label="Vehicle registration documents" name="vehicleDocuments" multiple />
            <h2 className="pt-4 text-xl font-bold">Emergency contact</h2>
            <Field label="Contact name" name="emergencyName" />
            <Field label="Contact phone" name="emergencyPhone" type="tel" />
            <Bank />
          </>
        )}

        {role === "restaurant" && (
          <>
            <Field label="Restaurant name" name="restaurantName" />
            <Field label="Business address" name="address" />
            <Field label="Nearest landmark" name="landmark" />
            <Field label="Areas you deliver to" name="areas" />
            <Field label="Opening days" name="days" placeholder="Monday to Saturday" />
            <Field label="Opening time" name="opens" type="time" />
            <Field label="Closing time" name="closes" type="time" />
            <Field label="CAC registration number (if registered)" name="cac" required={false} />
            <FileField label="Business registration document (if registered)" name="cacDocument" required={false} />
            <FileField label="Owner’s government-issued ID" name="ownerId" />
            <FileField label="Restaurant logo" name="logo" accept={images} />
            <FileField label="Restaurant photos" name="photos" accept={images} multiple />
            <Bank />
          </>
        )}

        <Field label="Password (at least 8 characters)" name="password" type="password" minLength={8} autoComplete="new-password" />
        <Field label="Confirm password" name="confirm" type="password" minLength={8} autoComplete="new-password" />
        <label className="flex gap-2">
  <input type="checkbox" required />
  <span>I agree to the <Link href="/terms" target="_blank" className="underline">Terms</Link> and <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link></span>
</label>
        <button className="w-full rounded-lg bg-orange py-3 font-semibold">Create account</button>
        <p role="status">{message}</p>
      </form>
      <p>Already registered? <Link href="/login" className="underline">Log in</Link></p>
    </div>
  );
}