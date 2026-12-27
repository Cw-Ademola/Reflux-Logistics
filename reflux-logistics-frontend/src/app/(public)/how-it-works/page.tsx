import { InfoPage } from "@/components/info-page";

export default function HowItWorks() {
  return <InfoPage steps title="How it works" intro="One account covers food and parcels."
    items={[
      ["Place a request", "Order food or book a parcel delivery."],
      ["A driver is assigned", "Reflux finds an eligible driver nearby."],
      ["Pay the delivery fee", "You pay when the driver reaches the pickup point."],
      ["Receive it", "Follow the delivery until it arrives."],
    ]} />;
}