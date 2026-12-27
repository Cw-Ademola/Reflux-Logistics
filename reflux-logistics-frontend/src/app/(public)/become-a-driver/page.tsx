import { InfoPage } from "@/components/info-page";

export default function BecomeADriver() {
  return <InfoPage title="Drive with Reflux" intro="Applications open when driver accounts are ready."
    items={[
      ["What you will need", "Identification, a driver’s licence where applicable, vehicle papers, an emergency contact and bank details."],
      ["Approval", "We review every application before you can accept jobs."],
      ["Earnings", "Customers pay you directly. You pay Reflux 10% of delivery fees by monthly invoice."],
    ]} />;
}