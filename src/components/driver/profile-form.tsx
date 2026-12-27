import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function DriverProfileForm() {
  return (
    <PreviewForm button="Save profile">
      <Field label="Full name" name="fullName" autoComplete="name" />
      <Field label="Phone number" name="phone" type="tel" autoComplete="tel" />
      <Field label="Vehicle type" name="vehicle" />
      <Field label="Plate number" name="plate" />
      <Field label="Bank name" name="bankName" />
      <Field label="Account number" name="accountNumber" inputMode="numeric" pattern="[0-9]{10}" title="10 digits" />
    </PreviewForm>
  );
}