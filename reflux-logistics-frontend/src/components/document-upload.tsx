"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

const labels: Record<string, string> = {
  profile_photo: "Profile photo",
  government_id: "Government-issued ID",
  drivers_licence: "Driver’s licence",
  vehicle_registration: "Vehicle registration",
  owner_id: "Owner’s government-issued ID",
  business_registration: "Business registration (if registered)",
  logo: "Restaurant logo",
  restaurant_photo: "Restaurant photo",
};

export function DocumentUpload() {
  const [required, setRequired] = useState<string[]>([]);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("Loading…");

    useEffect(() => {
    apiFetch("documents")
      .then((data) => {
        setRequired(data.required);
        setUploaded(data.uploaded);
        setMessage(data.status === "rejected" ? `Not approved: ${data.reason} Upload a corrected document.` : "");
      })
      .catch((err: Error) => setMessage(err.message));
  }, []);

  async function handleUpload(type: string, e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    const body = new FormData();
    body.append("type", type);
    body.append("file", file);
    setBusy(type);
    setMessage(`Uploading ${labels[type]}…`);
    try {
      await apiFetch("documents", { method: "POST", body });
      setUploaded((list) => [...new Set([...list, type])]);
      setMessage(`${labels[type]} uploaded.`);
    } catch (err) {
      setMessage((err as Error).message);
    }
    input.value = "";
    setBusy("");
  }

  return (
    <div className="max-w-md space-y-4">
      <p>JPG, PNG or PDF, up to 5 MB each. Choosing a new file replaces the old one.</p>
      {required.map((type) => (
        <label key={type} className="block rounded-lg border border-line p-4">
          <span className="font-semibold">{labels[type]}</span>
          <span className="block">{uploaded.includes(type) ? "Uploaded" : "Not uploaded"}</span>
          <input type="file" accept="image/jpeg,image/png,application/pdf" disabled={busy !== ""}
            onChange={(e) => handleUpload(type, e)} className="mt-2 block w-full" />
        </label>
      ))}
      <p role="status">{message}</p>
    </div>
  );
}