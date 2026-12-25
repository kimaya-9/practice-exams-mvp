"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { readPassword, readText } from "@/lib/form-data";
import { lastUseCookie } from "@/lib/last-use";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { cleanName, isDemoAccount, isNameTooLong, toUserData } from "@/lib/profile";
import { openedResetLink } from "@/lib/reset-link";
import { safeNext } from "@/lib/safe-next";
import { getRequestTexts } from "@/lib/texts/request";

// Server actions behind the sign-in, sign-up, sign-out and password forms.
// They run on the server only. Each returns { error } to show in the form,
// or redirects when it worked.

export async function signIn(_prevState, formData) {
  const { messages } = await getRequestTexts();
  const email = readText(formData, "email");
  const password = readPassword(formData, "password");
  const next = safeNext(readText(formData, "next"));

  if (!email || !password) {
    return { error: messages.enterEmailAndPassword, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // One message for every failure, so nobody can find out which emails have an account.
    return { error: messages.wrongLogin, email };
  }

  await startLastUse();
  redirect(next);
}

// The 5 hours without use (lib/last-use.js) start when signing in. proxy.js
// would only store the time with the next page the parent opens.
async function startLastUse() {
  const secure = (await siteOrigin()).startsWith("https:");
  (await cookies()).set(lastUseCookie(secure));
}

export async function signUp(_prevState, formData) {
  const { messages } = await getRequestTexts();
  const email = readText(formData, "email");
  const password = readPassword(formData, "password");
  const firstName = cleanName(readText(formData, "firstName"));
  const lastName = cleanName(readText(formData, "lastName"));
  // Sent back with every answer, so the parent does not have to type them again.
  const typed = { email, firstName, lastName };

  if (isNameTooLong(firstName) || isNameTooLong(lastName)) {
    return { error: messages.nameTooLong, ...typed };
  }
  if (!email) {
    return { error: messages.enterEmail, ...typed };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: messages.passwordTooShort, ...typed };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: toUserData({ firstName, lastName }) },
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { error: messages.accountExists, ...typed };
    }
    if (error.code === "weak_password") {
      return { error: messages.weakPassword, ...typed };
    }
    if (error.code === "email_address_invalid" || error.code === "validation_failed") {
      return { error: messages.invalidEmail, ...typed };
    }
    return { error: messages.signUpFailed, ...typed };
  }

  // With "Confirm email" turned on in Supabase there is no session yet.
  if (!data.session) {
    return { message: messages.confirmEmail, ...typed };
  }

  await startLastUse();
  redirect("/");
}

export async function signOut() {
  await endLogin(await createClient());
  redirect("/login");
}

async function endLogin(supabase) {
  const { error } = await supabase.auth.signOut();
  if (error) {
    // Supabase could not be reached, so the login cookies are still there.
    // Clear them on this device anyway, so "Sign out" always signs out here.
    await supabase.auth.signOut({ scope: "local" });
  }
}

// Builds "http://localhost:3000" or "https://preppilot-lac-nine.vercel.app"
// from the request, so the email link points back to the same site.
async function siteOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

export async function requestPasswordReset(_prevState, formData) {
  const { messages } = await getRequestTexts();
  const email = readText(formData, "email");
  if (!email) {
    return { error: messages.enterEmail };
  }

  const supabase = await createClient();
  const redirectTo = `${await siteOrigin()}/auth/confirm?next=/reset-password`;
  // The result is ignored on purpose. Supabase only sends (and only rate-limits)
  // emails for existing accounts, so any different answer, even "too many
  // emails", would tell a stranger that this email has an account.
  await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  return { message: messages.resetLinkSent };
}

export async function updatePassword(_prevState, formData) {
  const { messages } = await getRequestTexts();
  const password = readPassword(formData, "password");

  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: messages.newPasswordTooShort };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const { data: login } = await supabase.auth.getClaims();
  // Being signed in is not enough here: see lib/reset-link.js.
  if (!data.user || !openedResetLink(login?.claims)) {
    return { error: messages.resetLinkExpired, expired: true };
  }
  if (isDemoAccount(data.user)) {
    return { error: messages.demoAccount };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") {
      return { error: messages.samePassword };
    }
    if (error.code === "weak_password") {
      return { error: messages.weakPassword };
    }
    return { error: messages.passwordChangeFailed };
  }

  // Signing in with the new password replaces the login from the link, so one
  // link changes the password only once. Then sign out all other devices.
  const { error: loginError } = await supabase.auth.signInWithPassword({
    email: data.user.email,
    password,
  });
  if (loginError) {
    // The password is changed, but the login from the link is still active.
    // End it, so the link cannot be used again; the parent signs in themselves.
    await endLogin(supabase);
    redirect("/login");
  }
  await supabase.auth.signOut({ scope: "others" });
  redirect("/");
}
