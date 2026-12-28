// Asks the server to delete the account. Returns {} or { error }, a word in the
// texts. Without an answer nobody knows whether the account still exists.
export async function requestDeletion(password) {
  try {
    const response = await fetch("/api/delete-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const { deleted, error } = await response.json();
    return deleted ? {} : { error: error ?? "tryAgain" };
  } catch {
    return { error: "noAnswer" };
  }
}
