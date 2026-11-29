import { cookies } from "next/headers";
import { API_URL, SESSION, authEnabled } from "@/lib/session-cookies";

/** Streams the backend's CSV through, as the signed-in person. */
export async function GET(_: Request, ctx: RouteContext<"/reports/[id]/csv">) {
  const { id } = await ctx.params;
  const token = (await cookies()).get(SESSION.access)?.value;
  if (!authEnabled || !token) return new Response("Sign in first", { status: 401 });
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const res = await fetch(`${API_URL}/reports/${id}/csv`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!res.ok) return new Response("Report not available", { status: res.status });
  return new Response(await res.text(), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="mosqai-report-${id.slice(0, 8)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
