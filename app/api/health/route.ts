export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ status: "ok", app: "vinprep-learn", version: "0.1.0", phase: 1 }, { headers: { "Cache-Control": "no-store" } });
}
