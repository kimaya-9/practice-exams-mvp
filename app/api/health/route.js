import { connection } from "next/server";
import { checkDatabase } from "@/lib/health";
import { getSupabaseEnv } from "@/lib/supabase/env";
import pkg from "@/package.json";

// Health check: tells people, CI and monitors that the server and the database
// are working, and which version is running.
// Spec: openspec/specs/service-health/spec.md
export async function GET() {
  // Wait for a real request, so the answer is live and never a build-time copy.
  await connection();

  const database = await checkDatabase(getSupabaseEnv());
  const healthy = database === "ok";

  // Built field by field on purpose: never add secrets or process.env here.
  const body = {
    status: healthy ? "ok" : "error",
    app: "preppilot",
    version: pkg.version,
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "local",
    environment: process.env.VERCEL_ENV || "development",
    database,
    time: new Date().toISOString(),
  };

  return Response.json(body, {
    status: healthy ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
