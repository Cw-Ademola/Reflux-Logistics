import { InfoPage } from "@/components/info-page";

export default function Privacy() {
  return <InfoPage title="Privacy Policy" intro="Reflux Logistics is not yet open for accounts or orders. This policy will be completed before launch."
    items={[
      ["What we plan to collect", "Contact details, addresses, order records, verification documents from drivers and restaurants, and driver location during deliveries."],
      ["Why we need it", "To run accounts, deliver orders, verify partners and calculate commission."],
      ["Your rights", "The Nigeria Data Protection Act 2023 gives you rights over your personal data, including asking to see or correct it."],
    ]} />;
}