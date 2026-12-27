import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function AssignForm() {
  return (
    <PreviewForm button="Check assignment">
      <h2 className="text-xl font-bold">Assign a driver manually</h2>
      <Field label="Delivery number" name="delivery" />
      <Field label="Driver ID" name="driver" />
      <Field label="Reason" name="reason" />
    </PreviewForm>
  );
}