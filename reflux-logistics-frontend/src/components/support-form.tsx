import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function SupportForm() {
  return (
    <PreviewForm button="Check message">
      <Field label="Subject" name="subject" />
      <label className="block font-semibold">Message
        <textarea name="message" required rows={5}
          className="mt-1 w-full rounded-lg border border-navy/40 p-3 font-normal" />
      </label>
    </PreviewForm>
  );
}