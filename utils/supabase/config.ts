// Static property access is required for Next.js public environment inlining.
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key || !key.startsWith("sb_publishable_")) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".supabase.co") ||
        parsed.username || parsed.password || parsed.port || parsed.search || parsed.hash ||
        parsed.pathname !== "/") return null;
    return { url: parsed.origin, key };
  } catch { return null; }
}
export function requireSupabaseConfig() {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase public configuration is missing or invalid.");
  return config;
}
