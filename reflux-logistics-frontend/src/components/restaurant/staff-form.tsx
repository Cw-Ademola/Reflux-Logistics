import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

const permissions = ["Prepare orders", "Accept and reject orders", "Edit menu", "View finances"];

export function StaffForm() {
  return (
    <PreviewForm button="Check staff details">
      <Field label="Full name" name="fullName" />
      <Field label="Email" name="email" type="email" />
      <fieldset className="space-y-2">
        <legend className="font-semibold">What can they do?</legend>
        {permissions.map((permission) => (
          <label key={permission} className="flex gap-2">
            <input type="checkbox" name="permissions" value={permission} />
            {permission}
          </label>
        ))}
      </fieldset>
    </PreviewForm>
  );
}