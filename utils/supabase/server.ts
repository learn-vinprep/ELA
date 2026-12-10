import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { requireSupabaseConfig } from "./config";
import { authCookieOptions } from "./cookie-options";
export async function createClient(writable = false) {
  const store = await cookies();
  const {url,key} = requireSupabaseConfig();
  return createServerClient(url,key,{
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(cookiesToSet) {
        if (writable) {
          for (const {name,value,options} of cookiesToSet) store.set(name,value,options);
        } else {
          try {
            for (const {name,value,options} of cookiesToSet) store.set(name,value,options);
          } catch { /* Server Components cannot write; proxy refreshes. */ }
        }
      }
    }
  });
}
