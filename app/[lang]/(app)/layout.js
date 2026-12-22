import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Pages for signed-in parents.
export default function AppLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
      <SiteFooter />
    </>
  );
}
