import { PublicHeader } from "@/components/public-header";
import { SiteFooter } from "@/components/site-footer";

// Pages for signed-out visitors: start page, sign in, sign up and passwords.
export default function PublicLayout({ children }) {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
      <SiteFooter />
    </>
  );
}
