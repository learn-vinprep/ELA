import Link from "next/link";
export default function NotFound() {
  return <section className="wrap section"><h1 className="page-title">Page not found</h1><p>Return to the learning portal.</p><Link className="btn primary" href="/">Go home</Link></section>;
}
