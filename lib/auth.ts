import { redirect } from "next/navigation";
import { createClient } from "../utils/supabase/server";
import { getSupabaseConfig } from "../utils/supabase/config";
import { isRole, type Role } from "./content";

export type Profile = { id:string; role:Role; display_name:string|null; is_active:boolean };
export function isStaff(role:Role) { return role === "teacher" || role === "admin"; }

export async function identity(writable = false) {
  if (!getSupabaseConfig()) redirect("/access?status=unavailable");
  const supabase = await createClient(writable);
  const {data:{user},error} = await supabase.auth.getUser();
  if (error || !user || !user.email_confirmed_at || user.is_anonymous) redirect("/access?status=signin");
  const {data:claimsData,error:claimsError} = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims || claimsData.claims.sub !== user.id) redirect("/access?status=signin");
  return {supabase,user,aal:claimsData.claims.aal};
}

export async function activeAccount(writable = false) {
  const context = await identity(writable);
  const {data,error} = await context.supabase.from("profiles")
    .select("id,role,display_name,is_active").eq("id",context.user.id).maybeSingle();
  if (error || !data || !data.is_active || !isRole(data.role)) redirect("/account/pending");
  return {...context,profile:data as Profile};
}

export async function protectedAccount(expected?:Role) {
  const account = await activeAccount();
  if (isStaff(account.profile.role) && account.aal !== "aal2") redirect("/auth/mfa");
  if (expected && expected !== account.profile.role) redirect("/dashboard/"+account.profile.role);
  return account;
}

export function configuredOrigin() {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
      url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch { return null; }
}
