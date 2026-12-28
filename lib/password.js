// The rule for every new password. Shown in the forms and checked again on the
// server. Signing in does not use it, so older passwords keep working.
export const MIN_PASSWORD_LENGTH = 8;
// Supabase refuses more than 72 bytes.
const MAX_PASSWORD_BYTES = 72;

const RULES = {
  // Counts characters as people do: an emoji is one, not two.
  length: (password) => [...password].length >= MIN_PASSWORD_LENGTH,
  letter: (password) => /\p{L}/u.test(password),
  number: (password) => /\p{N}/u.test(password),
  special: (password) => /[^\p{L}\p{M}\p{N}\s]/u.test(password),
};
export const PASSWORD_RULES = Object.keys(RULES);

export function missingPasswordRules(password) {
  return PASSWORD_RULES.filter((rule) => !RULES[rule](password));
}

// What is wrong with a new password, as a text for the form, or null.
export function newPasswordError(password, { messages, passwordField }) {
  const missing = missingPasswordRules(password);
  if (missing.length > 0) return `${messages.passwordMissing} ${missing.map((rule) => passwordField.rules[rule]).join(", ")}.`;
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) return messages.passwordTooLong;
  return null;
}
