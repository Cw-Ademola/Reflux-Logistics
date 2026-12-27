import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function SettingsForms() {
  return (
    <div className="space-y-12">
      <PreviewForm button="Check commission rates">
        <h2 className="text-xl font-bold">Commission</h2>
        <Field label="Driver commission (%)" name="driverRate" type="number" min="0" max="100" step="0.1" defaultValue={10} />
        <Field label="Restaurant commission (%)" name="restaurantRate" type="number" min="0" max="100" step="0.1" defaultValue={10} />
      </PreviewForm>
      <PreviewForm button="Check delivery pricing">
        <h2 className="text-xl font-bold">Delivery pricing</h2>
        <Field label="Base fee (₦)" name="baseFee" type="number" min="0" />
        <Field label="Fee per kilometre (₦)" name="perKm" type="number" min="0" />
      </PreviewForm>
      <PreviewForm button="Check service area">
        <h2 className="text-xl font-bold">Service area</h2>
        <Field label="State" name="state" />
        <Field label="Town" name="town" />
      </PreviewForm>
    </div>
  );
}