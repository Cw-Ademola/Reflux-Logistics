import { Field } from "@/components/field";
import { FileField } from "@/components/file-field";
import { PreviewForm } from "@/components/preview-form";

export function PaymentForm() {
  return (
    <PreviewForm button="Check payment details">
      <h2 className="text-xl font-bold">Record a commission payment</h2>
      <Field label="Invoice number" name="invoice" />
      <Field label="Amount paid (₦)" name="amount" type="number" min="1" step="0.01" />
      <Field label="Payment reference" name="reference" />
      <Field label="Date paid" name="date" type="date" />
      <FileField label="Payment evidence" name="evidence" />
    </PreviewForm>
  );
}