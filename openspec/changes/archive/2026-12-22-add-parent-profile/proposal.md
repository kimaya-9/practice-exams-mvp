# Proposal: Names, a greeting and account settings

## Why

After signing in, parents land on an almost empty page, and PrepPilot does not know their name. On the account page they can only see their email and sign out: they cannot choose a new password there or add their name.

## What Changes

- "Create account" also asks for first name and last name. Both are optional, on `/signup` and in the card on the start page.
- "My exams" greets the parent to match the time of day, with the first name if it is known: "Good evening, Anna!". Below it are a short line, a "New exam" button and a small drawing while there are no exams.
- The account page becomes a settings page with the email, separate cards for name and password, and "Sign out" as before.
- Changing the password asks for the current password first. Other devices are signed out afterwards.
- The shared demo account cannot change its settings, so it keeps working for everyone who uses it.

## Capabilities

### New Capabilities

- `parent-profile`: the parent's name, the greeting, and changing name and password.

### Modified Capabilities

- `user-auth`: sign-up accepts a name, and the account page shows the settings.
- `app-shell`: "My exams" shows the greeting instead of only a placeholder line.

## Impact

- Pages: sign-up form, start page card, "My exams", account page, reset page, `/auth/confirm`; texts in English and German.
- Data: names are stored with the login account in Supabase. No new table and no new packages.
- Not included: changing the email address (needs a real email service first), deleting the account (planned separately), profile pictures, the child's name.
