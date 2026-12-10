import Link from "next/link";
import { requestRecovery } from "../actions";
export const dynamic="force-dynamic";
export default async function Forgot({searchParams}:{searchParams:Promise<{status?:string}>}) {
  const {status}=await searchParams;
  return <section className="wrap section narrow"><h1 className="page-title">Reset your password</h1><p>Enter your approved account email. If recovery is available, an email will be sent.</p>{status==="sent"&&<p role="status" className="notice">If the address is eligible, check your inbox and spam folder.</p>}{status==="unavailable"&&<p role="status" className="notice">Recovery is not configured. Contact VinPrep support.</p>}<form action={requestRecovery} className="auth-form"><label>Email<input type="email" name="email" required autoComplete="email" maxLength={254}/></label><button type="submit" className="btn primary">Request reset</button></form><Link className="btn secondary" href="/access">Back to sign in</Link></section>;
}
