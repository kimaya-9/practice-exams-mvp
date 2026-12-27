import { useId } from "react";
import Link from "next/link";
import { BackLink } from "@/components/back-link";
import { cn } from "@/lib/utils";

// Small building blocks shared by the sign-in, sign-up and password pages,
// so they all look the same and match the PrepPilot shell.

// back: { href, label } shows the way back above the title.
export function AuthCard({ title, description, back, children, footer }) {
  return (
    <section className="mx-auto w-full max-w-sm space-y-6">
      <div className="space-y-2">
        {back && <BackLink href={back.href}>{back.label}</BackLink>}
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      <div className="rounded-xl border bg-card p-6 shadow-sm">{children}</div>
      {footer && (
        <div className="space-y-1 text-center text-sm text-muted-foreground">{footer}</div>
      )}
    </section>
  );
}

// Shared look of every text input on the auth pages.
export const inputClassName = cn(
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors",
  "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "aria-invalid:border-destructive"
);

// Red star behind the label of a field that must be filled in. Screen readers skip
// it: the field's "required" attribute already tells them.
export function RequiredMark() {
  return (
    <span aria-hidden="true" className="ml-0.5 text-destructive">
      *
    </span>
  );
}

// The name is what the server action reads. The id is made up by React, because
// Next.js keeps earlier pages hidden in the document: two fields called "email"
// would mix up their labels.
export function Field({ label, name, className, ...inputProps }) {
  const id = useId();

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {inputProps.required && <RequiredMark />}
      </label>
      <input id={id} name={name} className={cn(inputClassName, className)} {...inputProps} />
    </div>
  );
}

// Red box for errors, green-blue box for confirmations. role="alert" makes
// screen readers announce it.
// Optional children (e.g. a helpful link) are shown under the error text.
export function FormMessage({ error, message, children }) {
  if (error) {
    return (
      <div role="alert" className="space-y-1 rounded-lg bg-destructive/10 px-3 py-2 text-sm">
        <p className="text-destructive">{error}</p>
        {children && <p className="text-foreground">{children}</p>}
      </div>
    );
  }
  if (message) {
    return (
      <p role="status" className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-foreground">
        {message}
      </p>
    );
  }
  return null;
}

export function TextLink({ href, children }) {
  return (
    <Link href={href} className="font-medium text-primary underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
