// A new password without the current one is only allowed shortly after opening
// the link in a reset email. Supabase writes into the login token how and when
// someone signed in ("amr") and signs the token, so this cannot be faked in the
// browser, unlike a cookie of our own.

const RESET_MINUTES = 15;

// All of these mean: signed in through a link in an email.
const EMAIL_LINK_METHODS = ["otp", "recovery", "magiclink"];

// claims: the checked content of the login token, from supabase.auth.getClaims().
export function openedResetLink(claims, now = Date.now()) {
  if (!Array.isArray(claims?.amr)) return false;
  return claims.amr.some(({ method, timestamp }) => {
    const ageInMinutes = (now / 1000 - timestamp) / 60;
    // A little below zero is fine: two servers' clocks are never exactly equal.
    return EMAIL_LINK_METHODS.includes(method) && ageInMinutes > -1 && ageInMinutes < RESET_MINUTES;
  });
}
