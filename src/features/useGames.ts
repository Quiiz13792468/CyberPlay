"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Game } from "@/types/planner";

const PALETTE = [
  "#6366f1", "#ef4444", "#f59e0b", "#10b981", "#3b82f6",
  "#a855f7", "#ec4899", "#14b8a6", "#f97316", "#84cc16",
];

/** 모임별 게임 목록. groupId가 null이면 조회하지 않는다. */
export function useGames(groupId: string | null) {
  const [games, setGames] = useState<Game[]>([]);

  const refresh = useCallback(async () => {
    if (!supabase || !groupId) return;
    const { data } = await supabase
      .from("games")
      .select("id, name, color")
      .eq("group_id", groupId)
      .order("created_at");
    if (data) setGames(data as Game[]);
  }, [groupId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addGame = useCallback(
    async (name: string): Promise<Game> => {
      if (!supabase || !groupId) throw new Error("Supabase가 설정되지 않았습니다.");
      const trimmed = name.trim();
      const existing = games.find((g) => g.name === trimmed);
      if (existing) return existing;

      const color = PALETTE[games.length % PALETTE.length];
      const { data, error } = await supabase
        .from("games")
        .insert({ group_id: groupId, name: trimmed, color })
        .select("id, name, color")
        .single();
      if (error) throw error;
      await refresh();
      return data as Game;
    },
    [games, groupId, refresh]
  );

  return { games, addGame };
}
