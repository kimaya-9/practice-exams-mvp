"use server";

import { revalidatePath } from "next/cache";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { readPassword, readText } from "@/lib/form-data";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { cleanName, isDemoAccount, isNameTooLong, toUserData } from "@/lib/profile";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { getRequestTexts } from "@/lib/texts/request";

// Server actions behind the settings on the account page.
// Each returns { error } or { message } to show in its form.

// The signed-in parent, or the reason why nothing may be changed.
async function getChangeableUser(supabase, messages) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: messages.signInAgain };
  if (isDemoAccount(data.user)) return { error: messages.demoAccount };
  return { user: data.user };
}

export async function changeName(_prevState, formData) {
  const { messages } = await getRequestTexts();
  const name = {
    firstName: cleanName(readText(formData, "firstName")),
    lastName: cleanName(readText(formData, "lastName")),
  };
  if (isNameTooLong(name.firstName) || isNameTooLong(name.lastName)) {
    return { error: messages.nameTooLong, ...name };
  }

  const supabase = await createClient();
  const { error: refused } = await getChangeableUser(supabase, messages);
  if (refused) return { error: refused };

  const { error } = await supabase.auth.updateUser({ data: toUserData(name) });
  if (error) return { error: messages.nameChangeFailed, ...name };

  // The greeting on "My exams" must not show the old name.
  revalidatePath("/", "layout");
  return { message: messages.nameSaved, ...name };
}

export async function changePassword(_prevState, formData) {
  const { messages } = await getRequestTexts();
  const currentPassword = readPassword(formData, "currentPassword");
  const newPassword = readPassword(formData, "newPassword");

  if (!currentPassword) return { error: messages.enterCurrentPassword };
  if (newPassword.length < MIN_PASSWORD_LENGTH) return { error: messages.newPasswordTooShort };

  const supabase = await createClient();
  const { user, error: refused } = await getChangeableUser(supabase, messages);
  if (refused) return { error: refused };

  const { error: checkError } = await checkPassword(user.email, currentPassword);
  if (checkError) {
    const wrong = checkError.code === "invalid_credentials";
    return { error: wrong ? messages.wrongCurrentPassword : messages.passwordChangeFailed };
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    if (error.code === "same_password") return { error: messages.samePassword };
    if (error.code === "weak_password") return { error: messages.weakPassword };
    return { error: messages.passwordChangeFailed };
  }

  // Whoever is still signed in elsewhere needs the new password now.
  const { error: othersError } = await supabase.auth.signOut({ scope: "others" });
  return { message: othersError ? messages.passwordChangedOnly : messages.passwordChanged };
}

// Tries a sign-in on a separate connection without cookies, so the parent's own
// login is not touched, and ends that extra login again.
async function checkPassword(email, password) {
  const { url, publishableKey } = getSupabaseEnv();
  const supabase = createPlainClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) await supabase.auth.signOut({ scope: "local" });
  return { error };
}
