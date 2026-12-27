export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line p-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-prose">{text}</p>
    </div>
  );
}