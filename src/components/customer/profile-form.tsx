import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function ProfileForm() {
  return (
    <PreviewForm button="Save profile">
      <Field label="Full name" name="fullName" autoComplete="name" />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label="Phone number" name="phone" type="tel" autoComplete="tel" />
    </PreviewForm>
  );
}