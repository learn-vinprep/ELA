import Link from "next/link";
export function Header() {
  return <header className="site-header"><div className="wrap header-inner">
    <Link href="/" className="brand" aria-label="VinPrep LEARN home">
      <span className="brand-name">VinPrep <span>LEARN</span></span>
      <span className="tagline">TEST PREP. TRANSFORMED.</span>
    </Link>
    <nav aria-label="Main navigation">
      <Link href="/#programs">Programs</Link>
      <Link href="/#approach">How it works</Link>
      <Link href="/preview">Dashboard previews</Link>
      <Link className="nav-cta" href="/access">Account access</Link>
    </nav>
  </div></header>;
}
export function Footer() {
  return <footer className="site-footer"><div className="wrap footer-inner">
    <div><strong>VinPrep LEARN</strong><p>TEST PREP. TRANSFORMED.</p></div>
    <p>Development preview · No student data is collected by this application.</p>
    <Link href="/access">Account access status</Link>
  </div></footer>;
}
