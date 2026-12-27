import { InfoPage } from "@/components/info-page";

export default function Faq() {
  return <InfoPage title="Questions and answers" intro="How Reflux will work when it opens."
    items={[
      ["When do I pay the delivery fee?", "When your assigned driver reaches the pickup point."],
      ["Can I choose my driver?", "No. Reflux assigns an available driver for you."],
      ["How are drivers approved?", "Drivers submit identification and vehicle documents, which we review before they can accept jobs."],
      ["What can’t I send?", "We will publish the list of prohibited items before launch."],
    ]} />;
}