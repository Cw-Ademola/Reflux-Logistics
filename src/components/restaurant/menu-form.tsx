import { Field } from "@/components/field";
import { FileField } from "@/components/file-field";
import { PreviewForm } from "@/components/preview-form";

export function MenuForm() {
  return (
    <PreviewForm button="Check menu item">
      <h2 className="text-xl font-bold">Add a food or drink</h2>
      <Field label="Item name" name="name" />
      <Field label="Category" name="category" placeholder="Rice dishes or drinks" />
      <Field label="Description" name="description" />
      <Field label="Price (₦)" name="price" type="number" min="1" step="0.01" />
      <Field label="Variations" name="variations" placeholder="Small, medium, large" required={false} />
      <Field label="Add-ons" name="addOns" placeholder="Extra meat, plantain" required={false} />
      <FileField label="Photo" name="photo" accept="image/jpeg,image/png" />
      <label className="flex gap-2">
        <input type="checkbox" name="available" defaultChecked />
        Available to order
      </label>
    </PreviewForm>
  );
}