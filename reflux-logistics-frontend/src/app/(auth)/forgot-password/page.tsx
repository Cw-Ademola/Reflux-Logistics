import Link from "next/link";
import { Field } from "@/components/field";
import { PreviewForm } from "@/components/preview-form";

export default function ForgotPassword() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-extrabold">Reset your password</h1>
      <PreviewForm button="Check email">
        <Field label="Email" name="email" type="email" autoComplete="email" />
      </PreviewForm>
      <Link href="/login" className="underline">Back to log in</Link>
    </div>
  );
}