"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import type { Portal } from "../lib/portals";
import { Logo } from "./logo";

export function PortalShell({ base, portal, children }: {
  base: string;
  portal: Portal;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const links = (
    <nav aria-label={`${portal.name} menu`} className="flex flex-col gap-1">
      {portal.sections.map(({ slug, label }) => {
        const href = slug ? `/${base}/${slug}` : `/${base}`;
        const active = path === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 ${active ? "bg-orange font-semibold text-navy" : "hover:underline"}`}>
            {label}
          </Link>
        );
      })}
      <Link href="/" className="mt-4 px-3 py-2 underline">Back to website</Link>
    </nav>
  );

  return (
    <div className="min-h-dvh md:flex">
      <aside className="bg-navy p-4 text-white md:w-64">
        <div className="mb-4">
  <Link href="/" aria-label="Reflux home"><Logo /></Link>
  {base !== "customer" && <p className="mt-1">{portal.name}</p>}
</div>
        {/* key closes the mobile menu after navigating */}
        <details key={path} className="md:hidden">
          <summary className="flex cursor-pointer items-center gap-2 py-2"><Menu size={20} /> Menu</summary>
          {links}
        </details>
        <div className="hidden md:block">{links}</div>
      </aside>
      <main className="flex-1 p-5 md:p-10">{children}</main>
    </div>
  );
}