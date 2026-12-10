import Link from "next/link";
import { dashboards, type Role } from "../../lib/content";
export const metadata = { title: "Dashboard previews" };
export default function Preview() {
  return <section className="wrap section"><p className="eyebrow">INTERFACE PREVIEW</p><h1 className="page-title">Choose a dashboard</h1><p className="section-intro">Public layout demonstrations only. Choosing a role does not grant access to an account or permissions.</p><div className="card-grid">{(Object.keys(dashboards) as Role[]).map(role=><article className="tile" key={role}><span className="status">Preview</span><h2>{dashboards[role].title}</h2><p>{dashboards[role].intro}</p><Link className="btn secondary" href={"/preview/"+role}>Open {dashboards[role].title.toLowerCase()} preview</Link></article>)}</div></section>;
}
