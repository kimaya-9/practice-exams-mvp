import { AuthCard, TextLink } from "@/components/auth-form";
import { getTexts } from "@/lib/texts";
import { SignupForm } from "./signup-form";

export async function generateMetadata() {
  return { title: (await getTexts()).signup.title };
}

export default async function SignupPage() {
  const { signup, passwordField, header } = await getTexts();

  return (
    <AuthCard
      title={signup.title}
      description={signup.description}
      back={{ href: "/", label: header.backToStart }}
      footer={
        <p>
          {signup.haveAccount} <TextLink href="/login">{signup.signIn}</TextLink>
        </p>
      }
    >
      <SignupForm texts={signup} passwordTexts={passwordField} />
    </AuthCard>
  );
}
