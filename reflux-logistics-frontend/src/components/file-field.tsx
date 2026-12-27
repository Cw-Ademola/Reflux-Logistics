"use client";

export function FileField({ label, name, accept = "image/jpeg,image/png,application/pdf", multiple = false, required = true }: {
  label: string; name: string; accept?: string; multiple?: boolean; required?: boolean;
}) {
  function checkSize(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const tooBig = Array.from(input.files ?? []).some((file) => file.size > 5 * 1024 * 1024);
    input.setCustomValidity(tooBig ? "Each file must be 5 MB or smaller." : "");
    input.reportValidity();
  }

  return (
    <label className="block font-semibold">
      {label}
      <input type="file" name={name} accept={accept} multiple={multiple} required={required} onChange={checkSize}
        className="mt-1 block w-full rounded-lg border border-navy/40 p-3 font-normal" />
    </label>
  );
}