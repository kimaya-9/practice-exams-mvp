import { Suspense } from "react";
import { AuthCard, FormMessage, TextLink } from "@/components/auth-form";
import { createClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata = { title: "Set new password · PrepPilot" };

export default function ResetPasswordPage({ searchParams }) {
  return (
    <AuthCard
      title="Set new password"
      description="Choose a new password for your PrepPilot account."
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
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (error || !data.user) {
    return (
      <div className="space-y-4">
        <FormMessage error="This reset link is invalid or has expired." />
        <p className="text-sm text-muted-foreground">
          Reset links work once, for one hour, in the browser where you asked for them.{" "}
          <TextLink href="/forgot-password">Request a new reset link</TextLink>
        </p>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
