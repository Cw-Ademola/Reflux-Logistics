export function InfoPage({ title, intro, items, steps = false, children }: {
  title: string;
  intro: string;
  items: [string, string][];
  steps?: boolean;
  children?: React.ReactNode;
}) {
  const List = steps ? "ol" : "ul";
  return (
    <article className="max-w-2xl">
      <h1 className="text-4xl font-extrabold">{title}</h1>
      <p className="mt-4 text-lg">{intro}</p>
      <List className={`mt-8 space-y-6 ${steps ? "list-decimal pl-5" : ""}`}>
        {items.map(([heading, text]) => (
          <li key={heading}>
            <h2 className="text-xl font-bold">{heading}</h2>
            <p className="mt-1">{text}</p>
          </li>
        ))}
      </List>
      {children && <div className="mt-8">{children}</div>}
    </article>
  );
}