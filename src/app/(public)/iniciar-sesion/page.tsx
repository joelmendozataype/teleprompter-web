import type { Metadata } from "next";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { messageFor } from "@/lib/errors";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <AuthCard title="Iniciar sesión">
      <SignInForm
        next={next}
        notice={error === "enlace" ? messageFor("LINK_EXPIRED") : undefined}
      />
    </AuthCard>
  );
}
