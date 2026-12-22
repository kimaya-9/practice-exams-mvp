// Read text fields from a submitted form. Missing fields and files become "".
export function readText(formData, name) {
  return readPassword(formData, name).trim();
}

// Password fields are not trimmed: spaces may be part of a password.
export function readPassword(formData, name) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}
