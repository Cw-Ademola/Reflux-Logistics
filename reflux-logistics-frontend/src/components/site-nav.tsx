"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { pages } from "@/lib/site";

export function SiteNav() {
  const path = usePathname();
  const links = pages.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
      className={path === href ? "text-orange underline" : "hover:underline"}>
      {label}
    </Link>
  ));

  return (
    <nav aria-label="Main">
      <details key={path} className="md:hidden">
        <summary className="flex cursor-pointer items-center gap-2"><Menu size={20} /> Menu</summary>
        <div className="mt-3 flex flex-col gap-3">{links}</div>
      </details>
      <div className="hidden flex-wrap gap-5 md:flex">{links}</div>
    </nav>
  );
}