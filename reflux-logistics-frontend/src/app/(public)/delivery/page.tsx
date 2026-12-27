import { InfoPage } from "@/components/info-page";

export default function Delivery() {
  return <InfoPage title="Reflux Delivery" intro="Send parcels, documents and business packages."
    items={[
      ["Book", "Enter the pickup, destination and package details, then see the price."],
      ["Get a driver", "Reflux assigns an available driver for you."],
      ["Pay at pickup", "You pay the delivery fee when the driver arrives to collect."],
    ]} />;
}