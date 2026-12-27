import { InfoPage } from "@/components/info-page";

export default function PartnerRestaurant() {
  return <InfoPage title="Partner your restaurant" intro="Applications open when restaurant accounts are ready."
    items={[
      ["What you will need", "Business details, location, identification, opening hours, photos and bank details."],
      ["Your menu", "You control your items, prices and availability."],
      ["Commission", "Customers pay you directly. You pay Reflux 10% of food sales by monthly invoice."],
    ]} />;
}