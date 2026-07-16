"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Member } from "@/types/planner";

const STORAGE_KEY = "cyberplay.member";

export function useMember() {
  const [member, setMember] = useState<Member | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Member;
        if (parsed?.id && parsed?.name) setMember(parsed);
      }
    } catch {
      // 저장된 값이 깨졌으면 무시하고 닉네임을 다시 받는다
    }
    setLoaded(true);
  }, []);

  const register = useCallback(async (name: string): Promise<Member> => {
    if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
    const trimmed = name.trim();

    const { data: existing, error: selectError } = await supabase
      .from("members")
      .select("id, name")
      .eq("name", trimmed)
      .maybeSingle();
    if (selectError) throw selectError;

    let m = existing as Member | null;
    if (!m) {
      const { data, error } = await supabase
        .from("members")
        .insert({ name: trimmed })
        .select("id, name")
        .single();
      if (error) throw error;
      m = data as Member;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(m));
    setMember(m);
    return m;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setMember(null);
  }, []);

  return { member, loaded, register, logout };
}
