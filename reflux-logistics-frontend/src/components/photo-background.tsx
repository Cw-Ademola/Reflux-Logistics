import Image from "next/image";

export function PhotoBackground({ src = "/images/rider.jpg", children }: {
  src?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate min-h-[75dvh] overflow-hidden rounded-2xl p-5">
      <Image src={src} alt="" fill sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-navy/60" />
      <div className="max-w-lg rounded-2xl bg-white p-5">{children}</div>
    </div>
  );
}