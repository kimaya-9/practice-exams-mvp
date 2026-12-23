// Next.js builds a template anew on every page change, so each page fades in.
export default function Template({ children }) {
  return <div className="page-enter has-[[data-fill]]:flex has-[[data-fill]]:flex-1 has-[[data-fill]]:flex-col">{children}</div>;
}
