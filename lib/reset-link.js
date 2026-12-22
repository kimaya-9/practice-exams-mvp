// A new password without the current one is only allowed after opening a reset
// link. /auth/confirm remembers that in this cookie, for the account that
// opened the link. Browser scripts cannot read it.
export const RESET_COOKIE = "reset-link";

export const RESET_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 15 * 60,
};

export function openedResetLink(user, cookieValue) {
  return Boolean(user?.id) && cookieValue === user.id;
}
