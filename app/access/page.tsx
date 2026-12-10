import Link from "next/link";
export const metadata = { title: "Account access" };
export default function Access() {
  return <section className="wrap section narrow"><p className="eyebrow">ACCOUNT ACCESS</p><h1 className="page-title">Accounts are not open yet.</h1><p className="lead">Secure registration, sign-in and parental consent will be added in a later phase. Do not submit any personal information or passwords to this preview.</p><Link className="btn primary" href="/preview">Explore dashboard previews</Link></section>;
}
