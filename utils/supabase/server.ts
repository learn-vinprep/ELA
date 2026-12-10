import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { requireSupabaseConfig } from "./config";
// For Server Components. Future session-changing route handlers must also
// forward the cache headers and cookies from setAll to their response.
export async function createClient() {
  const store = await cookies();
  const {url,key} = requireSupabaseConfig();
  return createServerClient(url,key,{
    cookies: {
      getAll: () => store.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const {name,value,options} of cookiesToSet) store.set(name,value,options);
        } catch {
          // Server Components cannot write cookies; the proxy refreshes them.
        }
      }
    }
  });
}
