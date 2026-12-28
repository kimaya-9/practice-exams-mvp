// Everything behind /api/delete-account, so it can be tested without a real account.
import { isWrongPassword } from "./check-password.js";
import { isDemoAccount } from "./profile.js";

const STATUS = { invalid: 400, signedOut: 401, demoAccount: 403, wrongPassword: 403, tryAgain: 500, unavailable: 503 };

// supabase: the client of the signed-in parent. admin: the client with the secret
// key, or null if the key is not set. The database deletes the exams and questions
// together with the user (supabase/schema.sql).
export async function deleteAccount(request, supabase, { admin, checkPassword, log = console.error }) {
  const { data, error: loginError } = await supabase.auth.getUser();
  if (loginError?.name === "AuthRetryableFetchError") return failed(log, "login not checked", loginError);
  // The account is already gone, but its login is still here: an earlier try worked,
  // and its answer got lost.
  if (loginError?.code === "user_not_found") return deleted(supabase);
  // Who is deleted comes only from the checked login, never from the request.
  const user = data?.user;
  if (!user) return refuse("signedOut");
  if (isDemoAccount(user)) return refuse("demoAccount");

  const password = await readPassword(request);
  if (!password) return refuse("invalid");
  if (!admin) {
    log("Delete account: SUPABASE_SECRET_KEY is not set");
    return refuse("unavailable");
  }

  const { error: passwordError } = await attempt(() => checkPassword(user.email, password));
  if (isWrongPassword(passwordError)) return refuse("wrongPassword");
  if (passwordError) return failed(log, "password not checked", passwordError);

  const { error } = await attempt(() => admin.auth.admin.deleteUser(user.id));
  // Not found: a second click, and the first one already did it.
  if (error && error.code !== "user_not_found") return failed(log, "not deleted", error);

  return deleted(supabase);
}

// Removes the login cookies. The account is gone, even if this fails.
async function deleted(supabase) {
  await attempt(() => supabase.auth.signOut({ scope: "local" }));
  return Response.json({ deleted: true });
}

function refuse(error) {
  return Response.json({ error }, { status: STATUS[error] });
}

// Only the code: messages could contain the parent's email address.
function failed(log, what, error) {
  log(`Delete account: ${what} (code ${error.code || "none"})`);
  return refuse("tryAgain");
}

async function attempt(action) {
  try {
    return await action();
  } catch (error) {
    return { error };
  }
}

// Only accepts JSON: other websites cannot send that on a parent's behalf.
async function readPassword(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  try {
    const { password } = await request.json();
    return typeof password === "string" ? password : null;
  } catch {
    return null;
  }
}
