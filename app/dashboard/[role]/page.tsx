import {notFound} from "next/navigation";
import Link from "next/link";
import {dashboards,isRole} from "../../../lib/content";
import {protectedAccount} from "../../../lib/auth";
import {logout} from "../../auth/actions";
export const dynamic="force-dynamic";
export default async function Dashboard({params}:{params:Promise<{role:string}>}) {
  const {role}=await params;
  if (!isRole(role)) notFound();
  const {supabase,profile}=await protectedAccount(role);
  const {data:students,error}=await supabase.from("students").select("id,grade_level").order("id").limit(100);
  const ids=students?.map(s=>s.id)??[];
  const names=ids.length?await supabase.from("profiles").select("id,display_name").in("id",ids):{data:[],error:null};
  const nameMap=new Map((names.data??[]).map(p=>[p.id,p.display_name]));
  const dashboard=dashboards[role];
  return <section className="wrap section"><p className="eyebrow">PROTECTED · INVITATION-ONLY TEST PORTAL</p><h1 className="page-title">{dashboard.title} dashboard</h1><p className="lead">Welcome, {profile.display_name||dashboard.title}.</p><div className="actions"><form action={logout}><button className="btn primary" type="submit">Sign out</button></form><Link className="btn secondary" href="/auth/set-password">Change password</Link></div>
    <h2>{role==="student"?"Your learning profile":"Authorized student records"}</h2>
    {error||names.error?<p className="notice">Unable to retrieve records securely.</p>:students?.length?<div className="table-scroll"><table className="account-table"><thead><tr><th>Student</th><th>Grade</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td>{nameMap.get(s.id)||"Student"}</td><td>{s.grade_level===0?"K":s.grade_level??"Not assigned"}</td></tr>)}</tbody></table></div>:<p>No authorized student records yet.</p>}
    <p className="small">Up to 100 records, filtered by Supabase RLS. Learning and billing features are not connected.</p>
    <div className="dashboard-grid">{dashboard.panels.map(([title,description])=><article key={title} className="tile"><span className="status">Planned feature</span><h2>{title}</h2><p>{description}</p></article>)}</div>
  </section>;
}
