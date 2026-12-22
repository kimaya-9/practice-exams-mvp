// Everything about the parent's name and the greeting that needs no database,
// so it can be tested on its own (tests/profile.test.mjs).

export const MAX_NAME_LENGTH = 50;

// The shared demo parent (scripts/seed-demo.mjs). Its settings stay as they are.
export const DEMO_EMAIL = "demo@example.com";

export function isDemoAccount(user) {
  return user?.email?.toLowerCase() === DEMO_EMAIL;
}

// "  Anna   Maria " -> "Anna Maria". Anything that is not text becomes "".
export function cleanName(value) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

export function isNameTooLong(name) {
  return [...name].length > MAX_NAME_LENGTH;
}

// How the name is stored with the login account in Supabase. null removes it.
export function toUserData({ firstName, lastName }) {
  return { first_name: firstName || null, last_name: lastName || null };
}

// Parents can change this data freely, so it is only ever displayed, never
// used to decide what someone may do.
export function readName(user) {
  const data = user?.user_metadata ?? {};
  return { firstName: cleanName(data.first_name), lastName: cleanName(data.last_name) };
}

// Hour 0–23 on the parent's device -> which greeting fits.
export function partOfDay(hour) {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}
