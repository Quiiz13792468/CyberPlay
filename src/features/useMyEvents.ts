"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { MyEvent } from "@/types/planner";

const SELECT = "id, group_id, game_id, date, start_time, end_time, game:games(id, name, color)";

/** 내가 속한 모든 모임에서 내가 올린 일정. from~to는 'YYYY-MM-DD' */
export function useMyEvents(memberId: string, groupIds: string[], from: string, to: string) {
  const [events, setEvents] = useState<MyEvent[]>([]);
  const groupKey = groupIds.join(",");

  useEffect(() => {
    if (!supabase || !groupKey) return;
    let stale = false;
    void supabase
      .from("events")
      .select(SELECT)
      .eq("member_id", memberId)
      .in("group_id", groupKey.split(","))
      .gte("date", from)
      .lte("date", to)
      .order("date")
      .order("start_time", { ascending: true, nullsFirst: true })
      .then(({ data }) => {
        if (stale || !data) return;
        // 같은 모임, 게임, 날짜, 시간으로 쌓인 중복 행은 한 건으로 본다
        const seen = new Set<string>();
        setEvents(
          (data as unknown as (MyEvent & { game_id: string })[]).filter((e) => {
            const k = [e.group_id, e.game_id, e.date, e.start_time, e.end_time].join("|");
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          })
        );
      });
    return () => {
      stale = true;
    };
  }, [memberId, groupKey, from, to]);

  return events;
}
