import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header, Footer } from "../components/header";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "VinPrep LEARN | English Language Arts", template: "%s | VinPrep LEARN" },
  description: "Explore VinPrep's planned adaptive English language arts learning platform.",
  robots: { index: false, follow: false }
};
export default function RootLayout({children}: {children: ReactNode}) {
  return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a><Header/><main id="main">{children}</main><Footer/></body></html>;
}
