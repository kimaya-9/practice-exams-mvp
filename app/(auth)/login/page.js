import { Suspense } from "react";
import { AuthCard, TextLink } from "@/components/auth-form";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in · PrepPilot" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Sign in"
      description="Welcome back! Sign in to create and print practice exams."
      footer={
        <>
          <p>
            New here? <TextLink href="/signup">Create an account</TextLink>
          </p>
          <p>
            <TextLink href="/forgot-password">Forgot your password?</TextLink>
          </p>
        </>
      }
    >
      {/* The form reads the URL (?next=…), so it renders inside Suspense. */}
      <Suspense fallback={<div className="h-56" />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
