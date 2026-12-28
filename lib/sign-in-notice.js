// Why the parent sees the sign-in page: "idle" after 5 hours without use, "deleted"
// after deleting the account. reason comes from the address, so it can be anything.
// texts: the "login" part of lib/texts.
export function signInNotice(reason, texts) {
  return reason === "idle" || reason === "deleted" ? texts[reason] : null;
}
