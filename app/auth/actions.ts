"use server";
import { redirect } from "next/navigation";
import { createClient } from "../../utils/supabase/server";
import { getSupabaseConfig } from "../../utils/supabase/config";
import { activeAccount, configuredOrigin, identity, isStaff } from "../../lib/auth";
const value = (form:FormData,name:string) => {
  const v=form.get(name); return typeof v==="string"?v:"";
};
const validEmail = (email:string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPassword = (password:string) => password.length >= 12 && password.length <= 72;
export async function login(form:FormData) {
  const email=value(form,"email").trim(), password=value(form,"password");
  if (!getSupabaseConfig()) redirect("/access?status=unavailable");
  if (!validEmail(email) || !password || password.length>1024) redirect("/access?status=invalid");
  const supabase=await createClient(true);
  const {error}=await supabase.auth.signInWithPassword({email,password});
  if (error) redirect("/access?status=invalid");
  redirect("/account");
}
export async function logout() {
  if (getSupabaseConfig()) {
    const supabase=await createClient(true);
    const {error}=await supabase.auth.signOut({scope:"local"});
    if (error) redirect("/account/signout-failed");
  }
  redirect("/access?status=signedout");
}
export async function requestRecovery(form:FormData) {
  const email=value(form,"email").trim();
  const origin=configuredOrigin();
  if (!getSupabaseConfig() || !origin) redirect("/auth/forgot?status=unavailable");
  if (validEmail(email)) {
    const supabase=await createClient(true);
    // Return identical response for existing, unknown and provider-rejected emails.
    await supabase.auth.resetPasswordForEmail(email,{redirectTo:origin+"/auth/confirm"});
  }
  redirect("/auth/forgot?status=sent");
}
export async function confirmEmail(form:FormData) {
  const token_hash=value(form,"token_hash"), type=value(form,"type");
  if (!getSupabaseConfig() || !token_hash || token_hash.length>512 ||
      !/^[A-Za-z0-9_-]+$/.test(token_hash) ||
      (type!=="invite" && type!=="recovery" && type!=="email")) redirect("/auth/confirm?status=invalid");
  const supabase=await createClient(true);
  const {error}=await supabase.auth.verifyOtp({token_hash,type});
  if (error) redirect("/auth/confirm?status=invalid");
  redirect(type==="email"?"/account":"/auth/set-password");
}
export async function updatePassword(form:FormData) {
  const {supabase,user,aal}=await identity(true);
  // Require an existing enrolled MFA factor before password change. For a
  // staff account with no factor, the first invite must be able to set a password.
  const {data:factors,error:factorError}=await supabase.auth.mfa.listFactors();
  if (factorError || !factors) redirect("/auth/set-password?status=unavailable");
  if (factors.all.some(f=>f.status==="verified") && aal!=="aal2") redirect("/auth/mfa?purpose=password");
  const password=value(form,"password");
  if (!validPassword(password) || password!==value(form,"confirm")) redirect("/auth/set-password?status=invalid");
  const {error}=await supabase.auth.updateUser({password});
  if (error) redirect("/auth/set-password?status=failed");
  // End the current session and revoke other refresh tokens after credential change.
  const {error:outError}=await supabase.auth.signOut({scope:"global"});
  if (outError) redirect("/account/signout-failed");
  redirect("/access?status=password");
}
export type EnrollmentState = {error?:string;factorId?:string;secret?:string};
export async function enrollMfa(_previous:EnrollmentState,_form:FormData):Promise<EnrollmentState> {
  const {supabase,profile,aal}=await activeAccount(true);
  if (!isStaff(profile.role)) return {error:"Staff enrollment is not available for this account."};
  const {data:factors,error}=await supabase.auth.mfa.listFactors();
  if (error || !factors) return {error:"Unable to check factors."};
  // Never allow an AAL1 session with a verified factor to enroll a replacement.
  if (factors.all.some(f=>f.status==="verified") || aal==="aal2") return {error:"Use your existing factor. Reload this page."};
  // Clear only abandoned unverified TOTP enrollments before starting over.
  for (const factor of factors.all.filter(f=>f.factor_type==="totp" && f.status==="unverified")) {
    const {error:removeError}=await supabase.auth.mfa.unenroll({factorId:factor.id});
    if (removeError) return {error:"Unable to restart enrollment."};
  }
  const result=await supabase.auth.mfa.enroll({factorType:"totp"});
  if (result.error || !result.data) return {error:"Unable to enroll a factor."};
  return {factorId:result.data.id,secret:result.data.totp.secret};
}
export async function verifyMfa(form:FormData) {
  const {supabase,profile}=await activeAccount(true);
  if (!isStaff(profile.role)) redirect("/account");
  const id=value(form,"factor_id"),code=value(form,"code"),purpose=value(form,"purpose")==="password"?"password":"account";
  const fail=()=>redirect("/auth/mfa?status=invalid"+(purpose==="password"?"&purpose=password":""));
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^\d{6}$/.test(code)) return fail();
  const {data:factors,error}=await supabase.auth.mfa.listFactors();
  if (error || !factors) return fail();
  const verified=factors.all.filter(f=>f.status==="verified");
  const target=factors.all.find(f=>f.id===id && f.factor_type==="totp");
  if (!target || (verified.length>0 && target.status!=="verified")) return fail();
  const result=await supabase.auth.mfa.challengeAndVerify({factorId:id,code});
  if (result.error) return fail();
  redirect(purpose==="password"?"/auth/set-password":"/account");
}
