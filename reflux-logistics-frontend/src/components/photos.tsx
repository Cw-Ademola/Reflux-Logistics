import Image from "next/image";

const photos = [
  { src: "/images/food.jpg", alt: "A freshly served meal" },
  { src: "/images/rider.jpg", alt: "A delivery rider on a motorcycle" },
];

export function Photos() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {photos.map(({ src, alt }) => (
        <Image key={src} src={src} alt={alt} width={800} height={600}
          className="aspect-[4/3] w-full rounded-2xl object-cover" />
      ))}
    </div>
  );
}