import Link from "next/link";
import { confirmEmail } from "../actions";
export const dynamic="force-dynamic";
export default async function Confirm({searchParams}:{searchParams:Promise<{token_hash?:string;type?:string;status?:string}>}) {
  const {token_hash,type,status}=await searchParams;
  const valid=typeof token_hash==="string" && token_hash.length>0 && token_hash.length<=512 && /^[A-Za-z0-9_-]+$/.test(token_hash) && (type==="invite"||type==="recovery"||type==="email");
  return <section className="wrap section narrow"><h1 className="page-title">Confirm your email link</h1>{valid && status!=="invalid"?<><p>Continue only if you requested this email or expected an invitation.</p><form action={confirmEmail} className="auth-form"><input type="hidden" name="token_hash" value={token_hash}/><input type="hidden" name="type" value={type}/><button className="btn primary" type="submit">Confirm and continue</button></form></>:<p role="status" className="notice">This link is invalid or expired. Request another recovery email or contact your account administrator.</p>}<Link className="btn secondary" href="/access">Back to sign in</Link></section>;
}
