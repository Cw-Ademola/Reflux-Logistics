import Link from "next/link";
import { LoginForm } from "@/components/login-form";

export default function Login() {
  return (
    <>
      <LoginForm title="Log in" />
      <p className="mx-auto max-w-md">New to Reflux? <Link href="/register" className="underline">Create an account</Link></p>
    </>
  );
}