import { Field } from "@/components/field";
import { FileField } from "@/components/file-field";
import { PreviewForm } from "@/components/preview-form";

export function ProofForm() {
  return (
    <PreviewForm button="Check proof of delivery">
      <p>This will be used when you have an active job.</p>
      <Field label="Recipient’s delivery code" name="code" inputMode="numeric"
        pattern="[0-9]{4,6}" title="4 to 6 digits" />
      <FileField label="Photo of the delivery" name="photo" accept="image/jpeg,image/png" />
    </PreviewForm>
  );
}