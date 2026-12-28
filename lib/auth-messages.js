// Turns the problems reported by Supabase into the texts of the forms.
// messages: the "messages" part of lib/texts.

const SIGN_UP = {
  user_already_exists: "accountExists",
  email_exists: "accountExists",
  weak_password: "weakPassword",
  email_address_invalid: "emailNotReachable",
  email_address_not_authorized: "emailNotReachable",
  validation_failed: "invalidEmail",
  over_email_send_rate_limit: "tooManyEmails",
  over_request_rate_limit: "tooManyTries",
  signup_disabled: "signUpClosed",
  email_provider_disabled: "signUpClosed",
};

export function signUpError(error, messages, log = console.error) {
  if (isOffline(error)) return messages.noConnection;
  const name = Object.hasOwn(SIGN_UP, error.code ?? "") ? SIGN_UP[error.code] : null;
  if (name) return messages[name];
  // Only the code: the message could contain the email address.
  log(`Sign-up failed (code ${error.code || "none"})`);
  return messages.signUpFailed;
}

// A wrong password and an unknown email get the same text, so nobody can find out
// which emails have an account. Supabase checks the password before it reports
// "not confirmed", so that text tells a stranger nothing either.
export function signInError(error, messages) {
  if (isOffline(error)) return messages.noConnection;
  if (error.code === "email_not_confirmed") return messages.emailNotConfirmed;
  if (error.code === "over_request_rate_limit") return messages.tooManyTries;
  return messages.wrongLogin;
}

// For a new password that Supabase refused, on the reset page and the account page.
export function passwordChangeError(error, messages, log = console.error) {
  if (error.code === "same_password") return messages.samePassword;
  if (error.code === "weak_password") return messages.weakPassword;
  // Only the code: the message could contain the email address.
  log(`Password change failed (code ${error.code || "none"})`);
  return messages.passwordChangeFailed;
}

// Only the form of an email address. Whether it exists shows when an email is sent.
export function looksLikeEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function emailError(email, messages) {
  if (!email) return messages.enterEmail;
  return looksLikeEmail(email) ? null : messages.invalidEmail;
}

function isOffline(error) {
  return error.name === "AuthRetryableFetchError";
}
