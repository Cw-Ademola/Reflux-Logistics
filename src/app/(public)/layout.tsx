import Link from "next/link";
import { SiteNav } from "@/components/site-nav";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-4">
          <Link href="/" className="font-display text-2xl font-bold">Reflux Logistics</Link>
          <SiteNav />
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">{children}</main>
      <footer className="bg-navy px-5 py-6 text-center text-white">
        Reflux Logistics. All rights reserved. <Link href="/privacy" className="underline">Privacy Policy</Link>
      </footer>
    </div>
  );
}