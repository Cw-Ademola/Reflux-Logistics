"use client";

import { useEffect, useState } from "react";
import { Field } from "@/components/field";
import { apiFetch } from "@/lib/api";

type Input = [name: string, label: string, type?: string];

const bank: Input[] = [["bankName", "Bank name"], ["accountNumber", "Account number (10 digits)"], ["accountName", "Account name"]];

const fields: Record<string, Input[]> = {
  driver: [
    ["address", "Home address"],
    ["vehicleDetails", "Vehicle make, model and colour"],
    ["plate", "Plate number"],
    ["emergencyName", "Emergency contact name"],
    ["emergencyPhone", "Emergency contact phone", "tel"],
    ...bank,
  ],
  restaurant_owner: [
    ["restaurantName", "Restaurant name"],
    ["address", "Restaurant address"],
    ["landmark", "Nearest landmark"],
    ["areas", "Areas you deliver to"],
    ["days", "Opening days"],
    ["opens", "Opening time", "time"],
    ["closes", "Closing time", "time"],
    ...bank,
  ],
};

type Data = { role: string; status: string; details: Record<string, string> | null };

export function PartnerProfile() {
  const [data, setData] = useState<Data | null>(null);
  const [message, setMessage] = useState("Loading…");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch("partner-profile")
      .then((result: Data) => { setData(result); setMessage(""); })
      .catch((err: Error) => setMessage(err.message));
  }, []);

  if (!data) return <p role="status">{message}</p>;
  const locked = data.status === "active" && data.details !== null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setBusy(true);
    try {
      await apiFetch("partner-profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body });
      setMessage("Your details are saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      {locked && <p>Your details are approved. Contact Reflux to change them.</p>}
            {data.role === "restaurant_owner" && <p>Customers will see your bank details so they can pay you.</p>}
      <fieldset disabled={locked || busy} className="space-y-4">
        {data.role === "driver" && (
          <label className="block font-semibold">Vehicle type
            <select name="vehicleType" defaultValue={data.details?.vehicleType ?? "motorcycle"}
              className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
              <option value="motorcycle">Motorcycle</option>
              <option value="car">Car</option>
            </select>
          </label>
        )}
        {fields[data.role].map(([name, label, type]) => (
          <Field key={name} name={name} label={label} type={type} defaultValue={data.details?.[name]} />
        ))}
        {!locked && <button className="rounded-lg bg-orange px-5 py-3 font-semibold">Save details</button>}
      </fieldset>
      <p role="status">{message}</p>
    </form>
  );
}