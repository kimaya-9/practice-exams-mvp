import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/[lang]/(public)/actions";
import { getTexts } from "@/lib/texts";

export async function generateMetadata() {
  return { title: (await getTexts()).account.title };
}

export default async function AccountPage() {
  const { account } = await getTexts();

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">{account.title}</h1>
      {/* Reads the login cookie, so it renders inside Suspense. */}
      <Suspense fallback={<div className="h-28 max-w-md rounded-xl border bg-card" />}>
        <AccountDetails />
      </Suspense>
    </section>
  );
}

async function AccountDetails() {
  const { account } = await getTexts();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  // proxy.js already sends signed-out visitors away; this is a second safety check.
  if (!data.user) redirect("/login?next=/account");

  return (
    <div className="max-w-md space-y-4 rounded-xl border bg-card p-6 shadow-sm">
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">{account.signedInAs}</p>
        <p className="font-medium break-all">{data.user.email}</p>
      </div>
      <form action={signOut}>
        <Button type="submit" variant="outline" size="lg">
          {account.signOut}
        </Button>
      </form>
    </div>
  );
}
