// Asks the server for a new exam. input: the values of the form, or
// { versionOf: id } for another version. Returns { id } or { error, fields }.
export async function requestExam(input) {
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    return await response.json();
  } catch {
    return { error: "tryAgain" };
  }
}
