import { InfoPage } from "@/components/info-page";

export default function Food() {
  return <InfoPage title="Reflux Food" intro="Order meals and drinks from restaurants that deliver to your area."
    items={[
      ["Choose", "Browse menus, pick your options and add extras."],
      ["Pay", "Pay the restaurant for your food. You pay the delivery fee when your driver reaches the restaurant."],
      ["Follow", "See your order move from the kitchen to your door."],
    ]} />;
}