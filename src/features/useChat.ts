"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/storage";
import type { ChatMessage } from "@/types/planner";

/** 새 글 알림(Broadcast)을 놓쳤을 때를 위한 안전망. 채팅 창이 열려 있을 때만 돈다. */
const POLL_MS = 20000;

/**
 * 모임 채팅. 읽기와 쓰기는 모두 RPC(chat_list, chat_send)로만 한다.
 * 함수가 모임 멤버인지 확인하므로 테이블을 직접 읽을 수 없다.
 * 새 글이 오면 Broadcast로 "새 글 있음"만 알리고, 내용은 각자 chat_list로 다시 읽는다.
 */
export function useChat(groupId: string, memberId: string) {
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.rpc("chat_list", {
      p_group_id: groupId,
      p_member_id: memberId,
      p_limit: 100,
    });
    if (error || !data) return;
    const next = (data as ChatMessage[]).slice().reverse();
    // 바뀐 게 없으면 상태를 그대로 둬서 스크롤이 튀지 않게 한다
    setMessages((prev) =>
      prev && prev.length === next.length && prev.at(-1)?.id === next.at(-1)?.id ? prev : next
    );
  }, [groupId, memberId]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    void refresh();
    const channel = client
      .channel(`chat:${groupId}`)
      .on("broadcast", { event: "new" }, () => void refresh())
      .subscribe();
    channelRef.current = channel;
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => {
      clearInterval(timer);
      channelRef.current = null;
      void client.removeChannel(channel);
    };
  }, [groupId, refresh]);

  const send = useCallback(
    async (body: string, photo?: Blob) => {
      if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
      const imageUrl = photo
        ? await uploadImage("chat", `${groupId}/${crypto.randomUUID()}`, photo)
        : null;
      const { error } = await supabase.rpc("chat_send", {
        p_group_id: groupId,
        p_member_id: memberId,
        p_body: body,
        p_image_url: imageUrl,
      });
      if (error) throw error;
      await refresh();
      void channelRef.current?.send({ type: "broadcast", event: "new", payload: {} });
    },
    [groupId, memberId, refresh]
  );

  return { messages, send };
}
