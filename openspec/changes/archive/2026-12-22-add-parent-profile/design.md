# Design: Names, a greeting and account settings

## Context

Login accounts live in Supabase Auth; the app's own tables only hold exams and questions. `/account` shows the email and "Sign out". `updatePassword` serves the reset page and accepts any signed-in session, so a signed-in parent who opens `/reset-password` can already set a new password without the old one. The spec does not want that. The email links land on `/auth/confirm`.

## Goals / Non-Goals

**Goals:** a personal welcome; parents manage their own account; someone at an unlocked computer cannot simply take over the account.

**Non-Goals:** changing the email address, deleting the account, profile pictures, translating Supabase's emails.

## Decisions

**1. Names in the account's user data, no new table.** Supabase stores `first_name` and `last_name` with the login account. A `profiles` table would need its own security rules and a trigger for two short texts. A parent can change this data freely, so it is only ever displayed, never used to decide what someone may do.

**2. The greeting uses the clock of the parent's device.** The server runs in another time zone. A small browser component chooses morning, afternoon or evening; until then its space stays reserved, so nothing jumps. The hour rule is a plain function with its own test.

**3. Two separate forms on `/account`.** Each has its own button and message, so a mistake in one does not affect the other.

**4. The server checks the current password.** It tries a sign-in with the current password on a separate connection that sets no cookies, then changes the password and signs out all other devices. The alternative, a setting in the Supabase dashboard, could be switched off by accident without anyone noticing.

**5. `/reset-password` only after a reset link.** Supabase notes in its signed login token how and when someone signed in. The page and the server action only accept a login through an email link that is at most 15 minutes old. A cookie of our own was tried first and rejected: a visitor could write it themselves. After the change the parent is signed in with the new password, so one link works once, and other devices are signed out.

**6. Demo account protected on the server.** All actions, also the password reset, refuse changes for `demo@example.com`; the page shows an explanation instead of the forms. `npm run seed` still resets its password.

## Risks / Trade-offs

- The checks for the current password and the demo account are in our server code. Someone who already has an open login and technical skill could call Supabase directly and skip them. For the demo account the damage is small: it only holds sample exams, and `npm run seed` resets its password → before real parents use the app, turn on Supabase's own "require current password" setting and test it together with the reset link.
- A login through any email link, also a sign-up confirmation, counts as a reset link for 15 minutes → accepted: whoever opens it controls the mailbox and could ask for a reset link anyway.
- After a password change, another device can keep its short-lived login for up to an hour. "My exams" and the account page ask Supabase on every visit and stop it at once → acceptable for now.
- Long names could break the greeting on phones → limit of 50 characters, and long words wrap.

## Migration Plan

No database change. Existing accounts simply have no name until the parent adds one. Rollback: revert the pull request; saved names stay unused.
