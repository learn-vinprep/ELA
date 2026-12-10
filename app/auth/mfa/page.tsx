import {redirect} from "next/navigation";
import {activeAccount,isStaff} from "../../../lib/auth";
import {logout,verifyMfa} from "../actions";
import {MfaEnrollment} from "../../../components/mfa-enrollment";
export const dynamic="force-dynamic";
export default async function Mfa({searchParams}:{searchParams:Promise<{purpose?:string;status?:string}>}) {
  const {supabase,profile,aal}=await activeAccount();
  const params=await searchParams, purpose=params.purpose==="password"?"password":"account";
  if (!isStaff(profile.role)) redirect("/account");
  if (aal==="aal2") redirect(purpose==="password"?"/auth/set-password":"/account");
  const {data,error}=await supabase.auth.mfa.listFactors();
  const verified=data?.all.filter(f=>f.status==="verified")??[];
  const totp=verified.filter(f=>f.factor_type==="totp");
  return <section className="wrap section narrow"><p className="eyebrow">STAFF SECURITY</p><h1 className="page-title">Multi-factor authentication</h1><p>Teachers and administrators must verify an authenticator code before accessing protected data.</p>
    {params.status==="invalid"&&<p role="alert" className="notice">Code verification failed. Try again with a current code.</p>}
    {error||!data?<p className="notice">Unable to verify factors. Contact your administrator.</p>:verified.length===0?<MfaEnrollment purpose={purpose}/>:totp.length===0?<p className="notice">An unsupported MFA method is enrolled. Contact your administrator for verified recovery.</p>:<form action={verifyMfa} className="auth-form"><input type="hidden" name="purpose" value={purpose}/><label>Authenticator<select name="factor_id">{totp.map((f,i)=><option key={f.id} value={f.id}>{f.friendly_name||"Authenticator "+(i+1)}</option>)}</select></label><label>Six-digit code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required/></label><button type="submit" className="btn primary">Verify code</button></form>}
    <form action={logout}><button className="btn secondary" type="submit">Sign out</button></form>
  </section>;
}
