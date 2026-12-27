import Link from "next/link";

const styles = {
  primary: "bg-orange text-navy hover:brightness-95",
  secondary: "border border-navy text-navy hover:bg-navy hover:text-white",
};

export function ButtonLink({ href, variant = "primary", children }: {
  href: string;
  variant?: keyof typeof styles;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={`inline-block rounded-lg px-5 py-3 font-semibold ${styles[variant]}`}>
      {children}
    </Link>
  );
}