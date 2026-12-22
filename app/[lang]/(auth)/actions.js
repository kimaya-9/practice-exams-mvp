"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { safeNext } from "@/lib/safe-next";
import { getRequestTexts } from "@/lib/texts/request";

// Server actions behind the sign-in, sign-up, sign-out and password forms.
// They run on the server only. Each returns { error } to show in the form,
// or redirects when it worked.

function readText(formData, name) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

// Password fields are not trimmed: spaces may be part of a password.
function readPassword(formData, name) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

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

  redirect(next);
}

export async function signUp(_prevState, formData) {
  const { messages } = await getRequestTexts();
  const email = readText(formData, "email");
  const password = readPassword(formData, "password");

  if (!email) {
    return { error: messages.enterEmail, email };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: messages.passwordTooShort, email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { error: messages.accountExists, email };
    }
    if (error.code === "weak_password") {
      return { error: messages.weakPassword, email };
    }
    if (error.code === "email_address_invalid" || error.code === "validation_failed") {
      return { error: messages.invalidEmail, email };
    }
    return { error: messages.signUpFailed, email };
  }

  // With "Confirm email" turned on in Supabase there is no session yet.
  if (!data.session) {
    return { message: messages.confirmEmail, email };
  }

  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    // Supabase could not be reached, so the login cookies are still there.
    // Clear them on this device anyway, so "Sign out" always signs out here.
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/login");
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
  if (!data.user) {
    return { error: messages.resetLinkExpired, expired: true };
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

  redirect("/");
}
