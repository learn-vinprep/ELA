import { getSupabaseConfig } from "../../../utils/supabase/config";
export const dynamic = "force-dynamic";
const reply = (status: string, code: number) =>
  Response.json({supabase:status},{status:code,headers:{"Cache-Control":"private, no-store"}});
export async function GET() {
  const config = getSupabaseConfig();
  if (!config) return reply("not_configured",503);
  try {
    // Verify Auth service reachability using the intentionally public key.
    // Never return upstream response bodies or configuration values.
    const result = await fetch(config.url+"/auth/v1/settings",{
      headers:{apikey:config.key},cache:"no-store",signal:AbortSignal.timeout(5000)
    });
    return result.ok ? reply("connected",200) : reply("connection_failed",503);
  } catch { return reply("connection_failed",503); }
}
