import { Logo } from "@/components/logo";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh px-5 py-10">
      <Link href="/" aria-label="Reflux home" className="mx-auto mb-8 block max-w-md">
  <Logo />
</Link>
      {children}
    </main>
  );
}