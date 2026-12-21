"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

// Server actions behind the sign-in, sign-up, sign-out and password forms.
// They run on the server only. Each returns { error } to show in the form,
// or redirects when it worked.

const MIN_PASSWORD_LENGTH = 8;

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
  const email = readText(formData, "email");
  const password = readPassword(formData, "password");
  const next = safeNext(readText(formData, "next"));

  if (!email || !password) {
    return { error: "Please enter your email and password.", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // One message for every failure, so nobody can find out which emails have an account.
    return { error: "Email or password is wrong.", email };
  }

  redirect(next);
}

export async function signUp(_prevState, formData) {
  const email = readText(formData, "email");
  const password = readPassword(formData, "password");

  if (!email) {
    return { error: "Please enter your email.", email };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      error: `Your password needs at least ${MIN_PASSWORD_LENGTH} characters.`,
      email,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { error: "An account with this email already exists. Please sign in.", email };
    }
    if (error.code === "weak_password") {
      return { error: "This password is too weak. Please choose a longer one.", email };
    }
    if (error.code === "email_address_invalid" || error.code === "validation_failed") {
      return { error: "Please enter a valid email address.", email };
    }
    return { error: "Sign-up did not work. Please try again.", email };
  }

  // With "Confirm email" turned on in Supabase there is no session yet.
  if (!data.session) {
    return {
      message: "Almost done: please click the link in the email we sent you.",
      email,
    };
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
  const email = readText(formData, "email");
  if (!email) {
    return { error: "Please enter your email." };
  }

  const supabase = await createClient();
  const redirectTo = `${await siteOrigin()}/auth/confirm?next=/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  if (error?.code === "over_email_send_rate_limit") {
    return { error: "Too many emails were sent. Please wait a few minutes and try again." };
  }

  // Same answer whether or not the email has an account.
  return {
    message: "If an account exists for this email, we sent a reset link.",
  };
}

export async function updatePassword(_prevState, formData) {
  const password = readPassword(formData, "password");

  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Your new password needs at least ${MIN_PASSWORD_LENGTH} characters.` };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { error: "This reset link has expired.", expired: true };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") {
      return { error: "Please choose a password that is different from your old one." };
    }
    if (error.code === "weak_password") {
      return { error: "This password is too weak. Please choose a longer one." };
    }
    return { error: "Changing the password did not work. Please try again." };
  }

  redirect("/");
}
