"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import { getUser, home, signOut, type Role, type User } from "@/lib/api";
import type { Portal } from "@/lib/portals";

const allowed: Record<string, Role[]> = {
  customer: ["customer"],
  driver: ["driver"],
  restaurant: ["restaurant_owner", "restaurant_staff"],
  dispatch: ["dispatcher", "admin", "super_admin"],
  admin: ["admin", "super_admin"],
};

export function PortalShell({ base, portal, children }: {
  base: string;
  portal: Portal;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getUser().then((found) => {
      if (!found) router.replace(base === "admin" || base === "dispatch" ? "/staff/login" : "/login");
      else if (!allowed[base].includes(found.role)) router.replace(home[found.role]);
      else setUser(found);
    });
  }, [base, router]);

  if (!user) return <p role="status" className="p-10">Checking your account…</p>;

  async function logOut() {
    try {
      await signOut();
      router.replace("/");
    } catch (err) {
      setError((err as Error).message);
    }
  }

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
      <button type="button" onClick={logOut} className="mt-4 px-3 py-2 text-left underline">Log out</button>
      <p role="status" className="px-3">{error}</p>
    </nav>
  );

  return (
    <div className="min-h-dvh md:flex">
      <aside className="bg-navy p-4 text-white md:w-64">
        <div className="mb-4">
          <Link href="/" aria-label="Reflux home"><Logo /></Link>
          {base !== "customer" && <p className="mt-1">{portal.name}</p>}
        </div>
        <details key={path} className="md:hidden">
          <summary className="flex cursor-pointer items-center gap-2 py-2"><Menu size={20} /> Menu</summary>
          {links}
        </details>
        <div className="hidden md:block">{links}</div>
      </aside>
      <main className="flex-1 p-5 md:p-10">
        {user.status === "pending" && (
          <p className="mb-6 rounded-lg border border-orange p-4">Your account is waiting for approval.</p>
        )}
        {children}
      </main>
    </div>
  );
}