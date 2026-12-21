import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/(auth)/actions";

export const metadata = { title: "Account · PrepPilot" };

export default function AccountPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Account</h1>
      {/* Reads the login cookie, so it renders inside Suspense. */}
      <Suspense fallback={<div className="h-28 max-w-md rounded-xl border bg-card" />}>
        <AccountDetails />
      </Suspense>
    </section>
  );
}

async function AccountDetails() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  // proxy.js already sends signed-out visitors away; this is a second safety check.
  if (!data.user) redirect("/login?next=/account");

  return (
    <div className="max-w-md space-y-4 rounded-xl border bg-card p-6 shadow-sm">
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">Signed in as</p>
        <p className="font-medium break-all">{data.user.email}</p>
      </div>
      <form action={signOut}>
        <Button type="submit" variant="outline" size="lg">
          Sign out
        </Button>
      </form>
    </div>
  );
}
