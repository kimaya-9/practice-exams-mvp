import { AuthCard, TextLink } from "@/components/auth-form";
import { getTexts } from "@/lib/texts";
import { ForgotPasswordForm } from "./forgot-password-form";

export async function generateMetadata() {
  return { title: (await getTexts()).forgotPassword.title };
}

export default async function ForgotPasswordPage() {
  const { forgotPassword } = await getTexts();

  return (
    <AuthCard
      title={forgotPassword.title}
      description={forgotPassword.description}
      back={{ href: "/login", label: forgotPassword.back }}
      footer={
        <p>
          {forgotPassword.remembered} <TextLink href="/login">{forgotPassword.signIn}</TextLink>
        </p>
      }
    >
      <ForgotPasswordForm texts={forgotPassword} />
    </AuthCard>
  );
}
