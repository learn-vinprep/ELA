import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./config";
import { authCookieOptions } from "./cookie-options";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({request});
  const config = getSupabaseConfig();
  if (!config) { response.headers.set("Cache-Control","private, no-store"); return response; }
  const supabase = createServerClient(config.url,config.key,{
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, cacheHeaders) {
        for (const {name,value} of cookiesToSet) request.cookies.set(name,value);
        const next = NextResponse.next({request});
        for (const cookie of response.cookies.getAll()) next.cookies.set(cookie);
        for (const {name,value,options} of cookiesToSet) next.cookies.set(name,value,options);
        for (const [name,value] of Object.entries(cacheHeaders ?? {})) next.headers.set(name,value);
        response = next;
      }
    }
  });
  // Validate the signed claims and refresh a stale session when needed.
  // No role authorization is performed here.
  await supabase.auth.getClaims();
  response.headers.set("Cache-Control","private, no-store");
  return response;
}
