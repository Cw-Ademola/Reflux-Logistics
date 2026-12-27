import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { PortalShell } from "@/components/portal-shell";
import { portals } from "@/lib/portals";
import { screens } from "@/lib/screens";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.entries(portals).flatMap(([portal, { sections }]) =>
    sections.map(({ slug }) => ({ portal, section: slug ? [slug] : [] })),
  );
}

export default async function PortalPage({ params }: {
  params: Promise<{ portal: string; section?: string[] }>;
}) {
  const { portal: key, section = [] } = await params;
  const portal = portals[key];
  const current = portal?.sections.find((item) => item.slug === section.join("/"));
  if (!portal || !current) notFound();

  return (
    <PortalShell base={key} portal={portal}>
      <h1 className="mb-6 text-3xl font-bold">{current.label}</h1>
      {screens[`${key}/${current.slug}`] ?? <EmptyState title="Nothing here yet" text={current.empty} />}
    </PortalShell>
  );
}