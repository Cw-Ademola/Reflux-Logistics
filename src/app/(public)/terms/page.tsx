import { InfoPage } from "@/components/info-page";

export default function Terms() {
  return <InfoPage title="Terms of Service" intro="These are draft terms. They will be completed before Reflux opens for orders."
    items={[
      ["Our service", "Reflux connects customers with restaurants and independent drivers."],
      ["Payments", "Customers pay restaurants and drivers directly."],
      ["Partner commission", "Drivers and restaurants pay Reflux 10% commission by monthly invoice."],
    ]} />;
}