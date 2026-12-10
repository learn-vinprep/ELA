import Link from "next/link";
import { login } from "../auth/actions";
import { getSupabaseConfig } from "../../utils/supabase/config";
export const metadata = {title:"Account access"};
export const dynamic="force-dynamic";
const messages:Record<string,string>={invalid:"Unable to sign in. Check your credentials and account status.",unavailable:"Account service is not configured.",signin:"Sign in to continue.",signedout:"You have signed out.",password:"Password updated. Sign in with your new password."};
export default async function Access({searchParams}:{searchParams:Promise<{status?:string}>}) {
  const {status}=await searchParams;
  const enabled=!!getSupabaseConfig();
  return <section className="wrap section narrow"><p className="eyebrow">INVITATION-ONLY ACCESS</p><h1 className="page-title">Sign in to VinPrep LEARN</h1><p className="lead">Only approved test accounts are enabled. Public registration remains closed.</p>
    {status && messages[status] && <p role="status" className="notice">{messages[status]}</p>}
    {enabled?<form action={login} className="auth-form"><label>Email<input type="email" name="email" autoComplete="username" required maxLength={254}/></label><label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={1024}/></label><button className="btn primary" type="submit">Sign in</button></form>:<p className="notice">Authentication configuration is pending.</p>}
    <div className="actions"><Link className="btn secondary" href="/auth/forgot">Forgot password?</Link><Link className="btn secondary" href="/preview">Explore public previews</Link></div>
  </section>;
}
