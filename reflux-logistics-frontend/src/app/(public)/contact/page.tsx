import { InfoPage } from "@/components/info-page";
import { contact } from "@/lib/site";

export default function Contact() {
  const { phone, email, address } = contact;
  return (
    <InfoPage title="Contact us" items={[]}
      intro={phone || email ? "Reach the Reflux team." : "Our contact details are coming soon."}>
      {phone && <p><a className="underline" href={`tel:${phone}`}>{phone}</a></p>}
      {email && <p><a className="underline" href={`mailto:${email}`}>{email}</a></p>}
      {address && <p>{address}</p>}
    </InfoPage>
  );
}