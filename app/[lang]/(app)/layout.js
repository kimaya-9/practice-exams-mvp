import { IdleWatch } from "@/components/idle-watch";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Pages for signed-in parents.
export default function AppLayout({ children }) {
  return (
    <>
      <IdleWatch />
      <SiteHeader />
      {/* A page with "data-fill" can use the whole height of the window. */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 print:max-w-none print:p-0 has-[[data-fill]]:flex has-[[data-fill]]:flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
