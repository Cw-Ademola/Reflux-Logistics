"use client";

import { useEffect, useState } from "react";
import { FoodImage, type ImageVariant } from "@/components/food-image";

export function ImagePicker({ label, name, variant }: { label: string; name: string; variant: ImageVariant }) {
  const [url, setUrl] = useState("");

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    const tooBig = !!file && file.size > 5 * 1024 * 1024;
    input.setCustomValidity(tooBig ? "The photo must be 5 MB or smaller." : "");
    input.reportValidity();
    setUrl(file && !tooBig ? URL.createObjectURL(file) : "");
  }

  return (
    <div className="space-y-2">
      <label className="block font-semibold">
        {label}
        <input type="file" name={name} accept="image/jpeg,image/png" required onChange={handleChange}
          className="mt-1 block w-full rounded-lg border border-navy/40 p-3 font-normal" />
      </label>
      {url && <FoodImage src={url} alt={`Preview of ${label}`} variant={variant} />}
    </div>
  );
}