// The database check behind /api/health.
// Spec: openspec/specs/service-health/spec.md

// Postgres error code for "permission denied".
const PERMISSION_DENIED = "42501";

// Asks the database for an exam without being signed in. The healthy answer is
// "permission denied": only the database itself says that, so it proves that it
// is running, that our key works, that the exams table exists and that
// strangers cannot read it. Anything else, even a successful answer, is an error.
//
// Uses only the public key, never the secret one. fetchFn, log and timeoutMs
// can be replaced in tests.
export async function checkDatabase({
  url,
  publishableKey,
  timeoutMs = 5000,
  fetchFn = fetch,
  log = console.error,
}) {
  try {
    const response = await fetchFn(new URL("/rest/v1/exams?select=id&limit=1", url), {
      headers: { apikey: publishableKey },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    const body = await response.json();
    if (body?.code === PERMISSION_DENIED) return "ok";
    log(`Health check: unexpected database answer (HTTP ${response.status}, code ${body?.code ?? "none"})`);
  } catch (error) {
    // Only a fixed word, never error.message: it could contain the address or key.
    const reason = error?.name === "TimeoutError" ? "timeout" : "no valid answer";
    log(`Health check: database problem (${reason})`);
  }
  return "error";
}
