import { AuthCard, TextLink } from "@/components/auth-form";
import { SignupForm } from "./signup-form";

export const metadata = { title: "Create account · PrepPilot" };

export default function SignupPage() {
  return (
    <AuthCard
      title="Create account"
      description="Make practice exams for your child in a few clicks."
      footer={
        <p>
          Already have an account? <TextLink href="/login">Sign in</TextLink>
        </p>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
