export function Field({ label, name, ...props }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block font-semibold">
      {label}
      <input name={name} required {...props}
        className="mt-1 w-full rounded-lg border border-navy/40 px-3 py-3 font-normal" />
    </label>
  );
}