import { supabase } from "@/lib/supabase";

/**
 * Supabase 무료 프로젝트는 일주일 동안 요청이 없으면 일시 정지된다.
 * vercel.json의 크론이 매일 이 주소를 불러 가벼운 조회를 한 번 보낸다.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabase) return Response.json({ ok: false, reason: "not configured" }, { status: 500 });
  const { error } = await supabase.from("groups").select("id", { count: "exact", head: true });
  if (error) return Response.json({ ok: false }, { status: 502 });
  return Response.json({ ok: true, at: new Date().toISOString() });
}
