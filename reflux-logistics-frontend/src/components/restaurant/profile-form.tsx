import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";
import { ImagePicker } from "@/components/image-picker";

export function RestaurantProfileForm() {
  return (
    <PreviewForm button="Check profile">
      <ImagePicker label="Cover photo" name="cover" variant="cover" />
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