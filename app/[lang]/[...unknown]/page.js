import { notFound } from "next/navigation";

// Catches every address without a page, so not-found.js is shown with the
// header, the footer and in the right language.
export default function UnknownPage() {
  notFound();
}
