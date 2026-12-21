import { AuthCard, TextLink } from "@/components/auth-form";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata = { title: "Forgot password · PrepPilot" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot password"
      description="Enter your email and we'll send you a link to set a new password."
      footer={
        <p>
          Remembered it? <TextLink href="/login">Sign in</TextLink>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
