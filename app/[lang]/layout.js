import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LANGUAGES, isLanguage } from "@/lib/language";
import { getTexts } from "@/lib/texts";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Pages set only their own title, e.g. "Sign in" -> "Sign in · PrepPilot".
export async function generateMetadata() {
  return {
    title: { default: "PrepPilot", template: "%s · PrepPilot" },
    description: (await getTexts()).description,
  };
}

// Every page is prepared once per language. proxy.js picks which one is shown;
// the address in the browser never contains the language.
export function generateStaticParams() {
  return LANGUAGES.map((language) => ({ lang: language }));
}

export default async function RootLayout({ children }) {
  const language = await lang();
  if (!isLanguage(language)) notFound();

  return (
    <html
      lang={language}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
