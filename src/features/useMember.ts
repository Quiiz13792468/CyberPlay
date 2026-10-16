"use client";

import { useCallback, useEffect, useState } from "react";
import { hashPin, isValidPin } from "@/lib/pin";
import { supabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/storage";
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
      .select("id, name, pin_hash, avatar_url")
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
      m = { id: existing.id, name: existing.name, avatar_url: existing.avatar_url };
    } else {
      const { data, error } = await supabase
        .from("members")
        .insert({ name: trimmed, pin_hash: hash })
        .select("id, name, avatar_url")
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

  /** 프로필 사진을 바꾼다. null이면 지운다. 올린 파일은 지우지 않는다(수 KB라 남겨도 부담이 없다). */
  const updateAvatar = useCallback(
    async (blob: Blob | null) => {
      if (!supabase || !member) throw new Error("로그인이 필요합니다.");
      const url = blob ? await uploadImage("avatars", `${member.id}/${Date.now()}`, blob) : null;
      const { error } = await supabase.from("members").update({ avatar_url: url }).eq("id", member.id);
      if (error) throw error;
      const next = { ...member, avatar_url: url };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setMember(next);
    },
    [member]
  );

  return { member, loaded, register, logout, updateAvatar };
}
