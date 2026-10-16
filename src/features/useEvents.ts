"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { EventInput, GameEvent } from "@/types/planner";

const SELECT =
  "id, member_id, game_id, date, start_time, end_time, member:members(id, name, avatar_url), game:games(id, name, color)";

type EventSlotKey = Pick<EventInput, "member_id" | "game_id" | "date" | "start_time" | "end_time">;

/** 같은 사람이 같은 날 같은 게임을 같은 시간(종일 포함)으로 올린 일정은 하나로 본다 */
const slotKey = (e: EventSlotKey) =>
  [e.member_id, e.game_id, e.date, e.start_time?.slice(0, 5) ?? "", e.end_time?.slice(0, 5) ?? ""].join("|");

/** from~to('YYYY-MM-DD') 범위 일정. 달력은 앞뒤 달 칸까지 보이므로 그리드 전체 범위를 넘긴다. */
export function useEvents(groupId: string | null, from: string, to: string) {
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase || !groupId) return;
    setLoading(true);
    const { data } = await supabase
      .from("events")
      .select(SELECT)
      .eq("group_id", groupId)
      .gte("date", from)
      .lte("date", to)
      .order("date")
      .order("start_time", { ascending: true, nullsFirst: true });
    if (data) {
      // 이미 쌓여 있는 중복 행도 한 건으로 보여준다
      const seen = new Set<string>();
      setEvents(
        (data as unknown as GameEvent[]).filter((e) => {
          const k = slotKey(e);
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        })
      );
    }
    setLoading(false);
  }, [groupId, from, to]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addEvents = useCallback(
    async (inputs: EventInput[]) => {
      if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
      const { data: existing } = await supabase
        .from("events")
        .select("member_id, game_id, date, start_time, end_time")
        .eq("group_id", inputs[0].group_id)
        .in("date", [...new Set(inputs.map((i) => i.date))]);
      const taken = new Set((existing ?? []).map((e) => slotKey(e as EventSlotKey)));
      const fresh = inputs.filter((i) => {
        const k = slotKey(i);
        if (taken.has(k)) return false;
        taken.add(k);
        return true;
      });
      if (fresh.length > 0) {
        const { error } = await supabase.from("events").insert(fresh);
        if (error) throw error;
      }
      await refresh();
    },
    [refresh]
  );

  const updateEvent = useCallback(
    async (id: string, patch: Partial<EventInput>) => {
      if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
      const { error } = await supabase.from("events").update(patch).eq("id", id);
      if (error) throw error;
      await refresh();
    },
    [refresh]
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;
      await refresh();
    },
    [refresh]
  );

  return { events, loading, addEvents, updateEvent, deleteEvent };
}
