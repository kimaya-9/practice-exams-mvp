import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/[lang]/(public)/actions";
import { isDemoAccount, readName } from "@/lib/profile";
import { getTexts } from "@/lib/texts";
import { cn } from "@/lib/utils";
import { DeleteAccount } from "./delete-account";
import { NameForm } from "./name-form";
import { PasswordForm } from "./password-form";

export async function generateMetadata() {
  return { title: (await getTexts()).account.title };
}

export default async function AccountPage() {
  const { account, exam } = await getTexts();

  return (
    <section className="-mt-5 space-y-6">
      <div className="space-y-2">
        <BackLink href="/">{exam.back}</BackLink>
        <h1 className="text-3xl font-semibold tracking-tight">{account.title}</h1>
      </div>
      {/* Reads the login cookie, so it renders inside Suspense. */}
      <Suspense fallback={<div className="h-28 rounded-xl border bg-card" />}>
        <AccountDetails />
      </Suspense>
    </section>
  );
}

async function AccountDetails() {
  const { account, header, passwordField } = await getTexts();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  // proxy.js already sends signed-out visitors away; this is a second safety check.
  // To "/", not to /login: proxy.js would send a login that was just ended on
  // another device from there back to this page, again and again.
  if (!data.user) redirect("/");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-6 shadow-sm">
        <div className="min-w-0 space-y-1">
          <p className="text-sm text-muted-foreground">{account.signedInAs}</p>
          <p className="font-medium break-all">{data.user.email}</p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="lg">
            {account.signOut}
          </Button>
        </form>
      </div>
      {isDemoAccount(data.user) ? (
        <p className="rounded-xl bg-primary/10 px-4 py-3 text-sm">{account.demoNote}</p>
      ) : (
        <div className="grid items-start gap-5 md:grid-cols-2">
          <SettingsCard title={account.nameTitle} description={account.nameDescription}>
            <NameForm texts={account} name={readName(data.user)} />
          </SettingsCard>
          <SettingsCard title={account.passwordTitle} description={account.passwordDescription}>
            <PasswordForm texts={account} passwordTexts={passwordField} email={data.user.email} />
          </SettingsCard>
          <SettingsCard title={account.deleting.title} description={account.deleting.description} className="md:col-span-2">
            <DeleteAccount texts={account} passwordTexts={passwordField} email={data.user.email} signInText={header.signIn} />
          </SettingsCard>
        </div>
      )}
    </div>
  );
}

function SettingsCard({ title, description, className, children }) {
  return (
    <section className={cn("space-y-5 rounded-xl border bg-card p-6 shadow-sm", className)}>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}
