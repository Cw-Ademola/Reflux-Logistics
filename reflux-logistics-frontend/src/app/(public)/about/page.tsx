import { InfoPage } from "@/components/info-page";

export default function About() {
  return <InfoPage title="About Reflux" intro="Reflux brings food ordering and parcel delivery together."
    items={[
      ["Independent drivers", "Drivers register with Reflux and deliver using their own vehicles."],
      ["Local restaurants", "Restaurants manage their own menus, prices and orders."],
    ]} />;
}