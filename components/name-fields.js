import { Field } from "@/components/auth-form";
import { MAX_NAME_LENGTH } from "@/lib/profile";

// First and last name, on sign-up and on the account page.
// texts: { firstName, lastName }
export function NameFields({ texts, firstName, lastName }) {
  return (
    <div className="grid grid-cols-2 items-end gap-3">
      <Field
        name="firstName"
        label={texts.firstName}
        autoComplete="given-name"
        maxLength={MAX_NAME_LENGTH}
        defaultValue={firstName}
      />
      <Field
        name="lastName"
        label={texts.lastName}
        autoComplete="family-name"
        maxLength={MAX_NAME_LENGTH}
        defaultValue={lastName}
      />
    </div>
  );
}
