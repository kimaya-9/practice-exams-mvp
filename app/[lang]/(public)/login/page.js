import { Suspense } from "react";
import { AuthCard, TextLink } from "@/components/auth-form";
import { getTexts } from "@/lib/texts";
import { LoginForm } from "./login-form";

export async function generateMetadata() {
  return { title: (await getTexts()).login.title };
}

export default async function LoginPage() {
  const { login, passwordField, header } = await getTexts();

  return (
    <AuthCard
      title={login.title}
      description={login.description}
      back={{ href: "/", label: header.backToStart }}
      footer={
        <>
          <p>
            {login.newHere} <TextLink href="/signup">{login.createAccount}</TextLink>
          </p>
          <p>
            <TextLink href="/forgot-password">{login.forgotPassword}</TextLink>
          </p>
        </>
      }
    >
      {/* The form reads the URL (?next=…), so it renders inside Suspense. */}
      <Suspense fallback={<div className="h-56" />}>
        <LoginForm texts={login} passwordTexts={passwordField} />
      </Suspense>
    </AuthCard>
  );
}
