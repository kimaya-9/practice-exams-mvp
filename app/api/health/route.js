import { connection } from "next/server";
import pkg from "@/package.json";

// Health check: tells people, CI and monitors that the server is running
// and which version it serves. Spec: openspec/specs/service-health/spec.md
export async function GET() {
  // Wait for a real request, so the answer is live and never a build-time copy.
  await connection();

  // Built field by field on purpose: never add secrets or process.env here.
  const body = {
    status: "ok",
    app: "preppilot",
    version: pkg.version,
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "local",
    environment: process.env.VERCEL_ENV || "development",
    time: new Date().toISOString(),
  };

  return Response.json(body, {
    headers: { "Cache-Control": "no-store" },
  });
}
