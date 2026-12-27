import Image from "next/image";

const variants = {
  thumbnail: { width: 800, height: 800, className: "aspect-square w-32" },
  banner: { width: 1600, height: 900, className: "aspect-video w-full" },
  cover: { width: 1200, height: 900, className: "aspect-[4/3] w-full max-w-md" },
};

export type ImageVariant = keyof typeof variants;

export function FoodImage({ src, alt, variant }: { src: string; alt: string; variant: ImageVariant }) {
  const { width, height, className } = variants[variant];
  return (
    <Image src={src} alt={alt} width={width} height={height}
      unoptimized={src.startsWith("blob:")}
      className={`rounded-2xl object-cover ${className}`} />
  );
}