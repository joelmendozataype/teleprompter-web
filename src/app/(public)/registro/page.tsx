import type { Metadata } from "next";
import { SignUpForm } from "@/features/auth/components/sign-up-form";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function SignUpPage() {
  return (
    <AuthCard title="Crear cuenta">
      <SignUpForm />
    </AuthCard>
  );
}
