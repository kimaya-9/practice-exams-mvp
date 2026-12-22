// Next.js builds a template anew on every page change, so each page fades in.
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>;
}
