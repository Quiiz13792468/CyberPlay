"use client";

import { useCallback, useEffect, useState } from "react";
import { hashPin, isValidPin } from "@/lib/pin";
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

  const register = useCallback(async (name: string, pin: string): Promise<Member> => {
    if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
    const trimmed = name.trim();
    if (!isValidPin(pin)) throw new Error("비밀번호는 숫자 4자리여야 해요.");
    const hash = await hashPin(trimmed, pin);

    const { data: existing, error: selectError } = await supabase
      .from("members")
      .select("id, name, pin_hash")
      .eq("name", trimmed)
      .maybeSingle();
    if (selectError) throw selectError;

    let m: Member;
    if (existing) {
      if (existing.pin_hash == null) {
        // v1 시절 멤버: 최초 입력한 PIN을 등록
        const { error } = await supabase
          .from("members")
          .update({ pin_hash: hash })
          .eq("id", existing.id);
        if (error) throw error;
      } else if (existing.pin_hash !== hash) {
        throw new Error("이미 사용 중인 닉네임이에요. 비밀번호가 일치하지 않습니다.");
      }
      m = { id: existing.id, name: existing.name };
    } else {
      const { data, error } = await supabase
        .from("members")
        .insert({ name: trimmed, pin_hash: hash })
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
