import type { NextRequest } from "next/server";
import { updateSession } from "./utils/supabase/proxy";
export async function proxy(request: NextRequest) {
  return updateSession(request);
}
// Add future authenticated routes explicitly; public previews need no session.
export const config = { matcher: ["/access/:path*","/account/:path*","/auth/:path*","/dashboard/:path*"] };
