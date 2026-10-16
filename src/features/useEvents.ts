"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { EventInput, GameEvent } from "@/types/planner";

const SELECT =
  "id, member_id, game_id, date, start_time, end_time, member:members(id, name), game:games(id, name, color)";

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
    if (data) setEvents(data as unknown as GameEvent[]);
    setLoading(false);
  }, [groupId, from, to]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addEvents = useCallback(
    async (inputs: EventInput[]) => {
      if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
      const { error } = await supabase.from("events").insert(inputs);
      if (error) throw error;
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
