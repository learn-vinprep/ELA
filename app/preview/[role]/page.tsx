import Link from "next/link";
import { notFound } from "next/navigation";
import { dashboards, isRole } from "../../../lib/content";
export function generateStaticParams() { return Object.keys(dashboards).map(role=>({role})); }
export const dynamicParams = false;
export default async function Dashboard({params}: {params: Promise<{role:string}>}) {
  const {role} = await params;
  if (!isRole(role)) notFound();
  const dashboard = dashboards[role];
  return <section className="wrap section dashboard"><aside className="dashboard-nav"><h2>Portal previews</h2><nav aria-label="Dashboard previews">{Object.entries(dashboards).map(([key,value])=><Link aria-current={key===role?"page":undefined} key={key} href={"/preview/"+key}>{value.title}</Link>)}</nav><Link href="/">Back to website</Link></aside><div><p className="eyebrow">DEMO ONLY · NO ACCOUNT ACCESS</p><h1 className="page-title">{dashboard.title} dashboard</h1><p className="section-intro">{dashboard.intro}</p><div className="notice">Authentication and live records are not connected. All sections below are placeholders; no personal information is displayed.</div><div className="dashboard-grid">{dashboard.panels.map(([title,description])=><article className="tile" key={title}><span className="status">Not connected</span><h2>{title}</h2><p>{description}</p></article>)}</div></div></section>;
}
