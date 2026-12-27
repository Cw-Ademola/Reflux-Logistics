import { Package, Utensils } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { Photos } from "@/components/photos";

const services = [
  { Icon: Utensils, name: "Reflux Food", text: "Meals and drinks from local restaurants, brought to your door.", href: "/food" },
  { Icon: Package, name: "Reflux Delivery", text: "Parcels, documents and business packages, collected and delivered.", href: "/delivery" },
];

const partners = [
  { name: "Have a motorcycle or car?", text: "Deliver with Reflux as an independent driver.", href: "/become-a-driver", action: "Drive with us" },
  { name: "Run a restaurant?", text: "Put your menu in front of more customers.", href: "/partner-restaurant", action: "Partner with us" },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="rounded-3xl bg-navy p-8 text-white sm:p-14">
        <h1 className="max-w-2xl text-4xl font-extrabold sm:text-6xl">Order a meal or send a parcel.</h1>
        <p className="mb-8 mt-4 max-w-prose text-lg">One account for both, with independent drivers.</p>
        <ButtonLink href="/how-it-works">See how it works</ButtonLink>
        <div aria-hidden className="mt-12 flex items-center">
          <span className="size-4 rounded-full border-4 border-white" />
          <span className="flex-1 border-t-4 border-dashed border-orange" />
          <span className="size-4 rounded-sm bg-orange" />
        </div>
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        {services.map(({ Icon, name, text, href }) => (
          <section key={name} className="rounded-2xl border border-line p-7">
            <Icon aria-hidden size={36} />
            <h2 className="mt-4 text-2xl font-bold">{name}</h2>
            <p className="mb-5 mt-2">{text}</p>
            <ButtonLink href={href} variant="secondary">About {name}</ButtonLink>
          </section>
        ))}
      </div>

      <div className="grid gap-8 border-t border-line pt-10 sm:grid-cols-2">
        {partners.map(({ name, text, href, action }) => (
          <section key={name}>
            <h2 className="text-xl font-bold">{name}</h2>
            <p className="mb-4 mt-2">{text}</p>
            <ButtonLink href={href}>{action}</ButtonLink>
          </section>
        ))}
      </div>
    </div>
  );
}