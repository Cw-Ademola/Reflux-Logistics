import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function AddressForm() {
  return (
    <PreviewForm button="Save address">
      <Field label="Name for this address" name="label" placeholder="Home or office" />
      <Field label="Street address" name="address" />
      <Field label="Town" name="town" />
      <Field label="Nearest landmark" name="landmark" />
    </PreviewForm>
  );
}