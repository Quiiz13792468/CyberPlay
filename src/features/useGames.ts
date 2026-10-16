"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Game } from "@/types/planner";

const PALETTE = [
  "#ff5c35", "#2f7cf6", "#16a34a", "#f5a524", "#e5487d",
  "#0ea5a4", "#8a6a3b", "#5b6b7a", "#d946b0", "#65a30d",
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
