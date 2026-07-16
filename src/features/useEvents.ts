"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { monthRange } from "@/lib/dates";
import type { EventInput, GameEvent } from "@/types/planner";

const SELECT =
  "id, member_id, game_id, date, start_time, end_time, member:members(id, name), game:games(id, name, color)";

export function useEvents(groupId: string | null, year: number, month: number) {
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase || !groupId) return;
    setLoading(true);
    const { from, to } = monthRange(year, month);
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
  }, [groupId, year, month]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addEvent = useCallback(
    async (input: EventInput) => {
      if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
      const { error } = await supabase.from("events").insert(input);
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

  return { events, loading, addEvent, updateEvent, deleteEvent };
}
