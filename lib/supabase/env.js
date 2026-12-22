// The two public Supabase settings. Safe for the browser: the publishable key
// only works together with Row Level Security. Never read the secret key here.
//
// Each variable is written out in full (process.env.NEXT_PUBLIC_...) because
// Next.js only copies NEXT_PUBLIC_* values into browser code when written that way.
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const missing = [];
  if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!publishableKey) missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (missing.length > 0) {
    throw new Error(
      `Missing ${missing.join(" and ")}. Copy .env.example to .env.local, fill in the Supabase values and restart "npm run dev".`
    );
  }

  return { url, publishableKey };
}
