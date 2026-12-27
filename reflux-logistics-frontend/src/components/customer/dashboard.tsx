import { Package, Utensils } from "lucide-react";
import { ButtonLink } from "@/components/button-link";

export function Dashboard() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl bg-navy p-7 text-white">
        <Utensils aria-hidden size={40} />
        <h2 className="my-4 text-2xl font-bold">Reflux Food</h2>
        <ButtonLink href="/customer/food">Order food</ButtonLink>
      </section>
      <section className="rounded-2xl border border-line p-7">
        <Package aria-hidden size={40} />
        <h2 className="my-4 text-2xl font-bold">Reflux Delivery</h2>
        <ButtonLink href="/customer/delivery">Send a parcel</ButtonLink>
      </section>
    </div>
  );
}