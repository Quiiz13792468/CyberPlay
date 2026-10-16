"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Group } from "@/types/planner";

const GROUP_SELECT = "id, name, invite_code";

/** 내가 속한 모임 리스트 */
export function useMyGroups(memberId: string | undefined) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase || !memberId) return;
    setLoading(true);
    const { data } = await supabase
      .from("group_members")
      .select(`joined_at, group:groups(${GROUP_SELECT}, group_members(count))`)
      .eq("member_id", memberId)
      .order("joined_at");
    if (data) {
      setGroups(
        data.map((row) => {
          const g = row.group as unknown as Group & { group_members: { count: number }[] };
          const memberCount = g.group_members[0]?.count;
          return { id: g.id, name: g.name, invite_code: g.invite_code, memberCount };
        })
      );
    }
    setLoading(false);
  }, [memberId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createGroup = useCallback(
    async (name: string): Promise<Group> => {
      if (!supabase || !memberId) throw new Error("로그인이 필요합니다.");
      const { data, error } = await supabase
        .from("groups")
        .insert({ name: name.trim() })
        .select(GROUP_SELECT)
        .single();
      if (error) throw error;
      const group = data as Group;
      const { error: joinError } = await supabase
        .from("group_members")
        .insert({ group_id: group.id, member_id: memberId });
      if (joinError) {
        // 참여 등록 실패 시 소속 멤버 없는 고아 모임이 남지 않도록 되돌린다
        await supabase.from("groups").delete().eq("id", group.id);
        throw joinError;
      }
      await refresh();
      return group;
    },
    [memberId, refresh]
  );

  return { groups, loading, createGroup };
}

export async function fetchGroup(id: string): Promise<Group | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from("groups")
    .select(GROUP_SELECT)
    .eq("id", id)
    .maybeSingle();
  return (data as Group) ?? null;
}

export async function fetchGroupByCode(code: string): Promise<Group | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from("groups")
    .select(GROUP_SELECT)
    .eq("invite_code", code)
    .maybeSingle();
  return (data as Group) ?? null;
}

export async function isGroupMember(groupId: string, memberId: string): Promise<boolean> {
  if (!supabase) return false;
  const { data } = await supabase
    .from("group_members")
    .select("member_id")
    .eq("group_id", groupId)
    .eq("member_id", memberId)
    .maybeSingle();
  return Boolean(data);
}

export async function joinGroup(groupId: string, memberId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
  const { error } = await supabase
    .from("group_members")
    .upsert({ group_id: groupId, member_id: memberId });
  if (error) throw error;
}
