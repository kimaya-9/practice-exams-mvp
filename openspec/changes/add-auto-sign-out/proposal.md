# Proposal: Automatic sign-out

## Why

A parent stays signed in on a device until they click "Sign out", even for weeks. On a computer the family shares, a child can open PrepPilot and read the answers of the next exam.

## What Changes

- After 5 hours without use, the parent is signed out on that device. Using the app at any time starts the 5 hours again.
- The sign-in page then says why, in English and German. After signing in, the parent is back on the page they wanted.
- A page that was left open is hidden too: it goes to the sign-in page instead of still showing the answers.
- "Sign out", links in emails and other devices work as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-auth`: signing out after 5 hours without use, on this device only.

## Impact

- Code: `proxy.js`, a small file with the time rule, the sign-in page, the page behind email links, a small component on the signed-in pages; texts in English and German.
- Data: one more necessary cookie with the time of the last use. No database change, no new packages, no cost.
- Parents who are signed in when this goes live stay signed in; their 5 hours start with the next visit.
- Not included: a setting to choose the time, "Keep me signed in", a warning before signing out, signing out on all devices.
