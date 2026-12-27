import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh px-5 py-10">
      <Link href="/" className="mx-auto mb-8 block max-w-md font-display text-2xl font-bold">
        Reflux Logistics
      </Link>
      {children}
    </main>
  );
}