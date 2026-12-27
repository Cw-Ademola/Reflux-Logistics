import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function DeliveryForm() {
  return (
    <PreviewForm button="Check delivery details">
      <h2 className="text-xl font-bold">Pickup</h2>
      <Field label="Pickup address" name="pickup" />
      <Field label="Pickup landmark" name="pickupLandmark" />
      <Field label="Sender’s phone" name="senderPhone" type="tel" />
      <h2 className="text-xl font-bold">Destination</h2>
      <Field label="Destination address" name="destination" />
      <Field label="Destination landmark" name="destinationLandmark" />
      <Field label="Recipient’s name" name="recipient" />
      <Field label="Recipient’s phone" name="recipientPhone" type="tel" />
      <h2 className="text-xl font-bold">Package</h2>
      <label className="block font-semibold">Package type
        <select name="type" required className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal">
          <option value="">Choose one</option>
          <option>Document</option>
          <option>Personal package</option>
          <option>Business package</option>
        </select>
      </label>
      <Field label="What’s inside?" name="description" />
      <Field label="Approximate weight (kg)" name="weight" type="number" min="0.1" step="0.1" />
    </PreviewForm>
  );
}