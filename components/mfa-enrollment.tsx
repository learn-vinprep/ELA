"use client";
import {useActionState} from "react";
import {enrollMfa,verifyMfa,type EnrollmentState} from "../app/auth/actions";
export function MfaEnrollment({purpose}:{purpose:string}) {
  const [state,action,pending]=useActionState<EnrollmentState,FormData>(enrollMfa,{});
  return <div className="auth-form">{state.error&&<p role="alert" className="notice">{state.error}</p>}
    {!state.factorId?<form action={action}><button className="btn primary" type="submit" disabled={pending}>{pending?"Preparing…":"Set up authenticator"}</button></form>:<>
      <p>Add a time-based account in your authenticator app using this private setup key. Do not share or save it in screenshots.</p>
      <code className="mfa-secret">{state.secret}</code>
      <form action={verifyMfa} className="auth-form"><input type="hidden" name="factor_id" value={state.factorId}/><input type="hidden" name="purpose" value={purpose}/><label>Six-digit code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required/></label><button className="btn primary" type="submit">Verify and activate MFA</button></form>
    </>}
  </div>;
}
