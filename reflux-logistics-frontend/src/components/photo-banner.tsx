import Image from "next/image";

export function PhotoBanner({ src, alt }: { src: string; alt: string }) {
  return (
    <Image src={src} alt={alt} width={1200} height={400}
      className="mb-6 h-48 w-full rounded-2xl object-cover sm:h-64" />
  );
}