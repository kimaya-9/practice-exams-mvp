import { Suspense } from "react";
import { AuthCard, FormMessage, TextLink } from "@/components/auth-form";
import { createClient } from "@/lib/supabase/server";
import { getTexts } from "@/lib/texts";
import { ResetPasswordForm } from "./reset-password-form";

export async function generateMetadata() {
  return { title: (await getTexts()).resetPassword.title };
}

export default async function ResetPasswordPage({ searchParams }) {
  const { resetPassword } = await getTexts();

  return (
    <AuthCard
      title={resetPassword.title}
      description={resetPassword.description}
    >
      {/* Reads the login cookie and the URL, so it renders inside Suspense. */}
      <Suspense fallback={<div className="h-40" />}>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

// Only someone who came from a valid reset link has a session here.
async function ResetPasswordContent({ searchParams }) {
  const { resetPassword, passwordField } = await getTexts();
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (error || !data.user) {
    return (
      <div className="space-y-4">
        <FormMessage error={resetPassword.invalidLink} />
        <p className="text-sm text-muted-foreground">
          {resetPassword.linkHelp}{" "}
          <TextLink href="/forgot-password">{resetPassword.requestNewLink}</TextLink>
        </p>
      </div>
    );
  }

  return <ResetPasswordForm texts={resetPassword} passwordTexts={passwordField} />;
}
