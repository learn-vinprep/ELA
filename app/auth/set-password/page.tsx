import { identity } from "../../../lib/auth";
import { updatePassword, logout } from "../actions";
import Link from "next/link";
export const dynamic="force-dynamic";
export default async function SetPassword({searchParams}:{searchParams:Promise<{status?:string}>}) {
  const {supabase,aal}=await identity();
  const {data,error}=await supabase.auth.mfa.listFactors();
  const requiresMfa=!!data?.all.some(f=>f.status==="verified") && aal!=="aal2";
  const {status}=await searchParams;
  return <section className="wrap section narrow"><h1 className="page-title">Set a new password</h1><p>Choose a unique password of 12–72 characters.</p>
    {status&&<p className="notice" role="status">Unable to update password. Check both entries or contact support.</p>}
    {error?<p className="notice">Unable to verify security factors.</p>:requiresMfa?<Link className="btn primary" href="/auth/mfa?purpose=password">Verify MFA first</Link>:<form action={updatePassword} className="auth-form"><label>New password<input type="password" name="password" minLength={12} maxLength={72} required autoComplete="new-password"/></label><label>Confirm new password<input type="password" name="confirm" minLength={12} maxLength={72} required autoComplete="new-password"/></label><button className="btn primary" type="submit">Save password</button></form>}
    <form action={logout}><button className="btn secondary" type="submit">Sign out</button></form>
  </section>;
}
