import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export function RestaurantProfileForm() {
  return (
    <PreviewForm button="Check profile">
      <Field label="Restaurant name" name="name" />
      <Field label="Phone number" name="phone" type="tel" />
      <Field label="Address" name="address" />
      <Field label="Areas you deliver to" name="areas" />
      <Field label="Opening days" name="days" />
      <Field label="Opening time" name="opens" type="time" />
      <Field label="Closing time" name="closes" type="time" />
    </PreviewForm>
  );
}