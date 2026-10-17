import { supabase } from "@/lib/supabase";

/**
 * 첫 화면에 보여줄 사용 현황. 사람 수는 닉네임을 만든 멤버 수이고,
 * 진행 중인 모임은 오늘(한국 날짜) 이후 일정이 하나라도 있는 모임이다.
 */
export const dynamic = "force-dynamic";

const EVENT_ROW_LIMIT = 5000;

export async function GET() {
  if (!supabase) return Response.json({ ok: false }, { status: 500 });
  const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

  const [members, upcoming] = await Promise.all([
    supabase.from("members").select("id", { count: "exact", head: true }),
    supabase.from("events").select("group_id").gte("date", today).limit(EVENT_ROW_LIMIT),
  ]);
  if (members.error || upcoming.error) return Response.json({ ok: false }, { status: 502 });

  return Response.json(
    {
      ok: true,
      members: members.count ?? 0,
      activeGroups: new Set((upcoming.data ?? []).map((e) => e.group_id)).size,
    },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}
