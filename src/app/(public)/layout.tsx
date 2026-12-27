import Link from "next/link";
import { Logo } from "@/components/logo";
import { SiteNav } from "@/components/site-nav";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-4">
          <Link href="/" aria-label="Reflux home" className="self-start">
            <Logo />
          </Link>
          <SiteNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">{children}</main>

      <footer className="bg-navy px-5 py-6 text-center text-white">
        <div className="mb-3 flex justify-center">
          <Logo />
        </div>
        <p>Reflux Logistics. All rights reserved.</p>
        <p className="mt-2 flex justify-center gap-5 underline">
          <Link href="/faq">FAQ</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/privacy">Privacy Policy</Link>
        </p>
      </footer>
    </div>
  );
}