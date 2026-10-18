"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, SendIcon } from "@animateicons/react/lucide";
import { useChat } from "@/features/useChat";
import { dateHeading, toDateKey } from "@/lib/dates";
import { resizeImage } from "@/lib/image";
import type { Member } from "@/types/planner";
import Avatar from "./Avatar";
import ImageViewer from "./ImageViewer";
import IconButton from "./IconButton";
import Sheet from "./Sheet";

interface Props {
  groupId: string;
  groupName: string;
  member: Member;
  onClose: () => void;
}

/** 사진은 긴 변 1280px WebP로 줄여서(보통 100~300KB) 올린다. 영상은 올리지 않는다. */
const PHOTO_MAX_SIDE = 1280;

const timeOf = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export default function ChatModal({ groupId, groupName, member, onClose }: Props) {
  const { messages, send } = useChat(groupId, member.id);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // 맨 아래를 보고 있을 때만 새 글, 사진이 늦게 뜰 때 따라 내려간다(위쪽 대화를 읽는 중이면 가만히 둔다)
  const stickToBottom = useRef(true);

  const scrollToBottom = () => {
    const el = listRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  };

  useEffect(scrollToBottom, [messages?.length]);

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.preview);
    };
  }, [photo]);

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const blob = await resizeImage(file, PHOTO_MAX_SIDE);
      if (blob.size > 1_000_000) throw new Error("too large");
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
    } catch {
      setError("이 파일은 올릴 수 없어요. 사진만 올릴 수 있어요.");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || (!text.trim() && !photo)) return;
    setBusy(true);
    setError(null);
    try {
      stickToBottom.current = true;
      await send(text, photo?.blob);
      setText("");
      setPhoto(null);
    } catch {
      setError("보내지 못했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setBusy(false);
    }
  };

  let lastDay = "";

  return (
    <Sheet title="채팅" subtitle={`${groupName} 멤버끼리만 보여요`} onClose={onClose} tall closeIcon>
      <div className="mt-4 flex min-h-0 flex-1 flex-col sm:h-[68dvh] sm:flex-none">
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto overscroll-contain pr-1"
          aria-live="polite"
          onScroll={(e) => {
            const el = e.currentTarget;
            stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
        >
          {messages === null ? (
            <p className="text-muted">불러오는 중</p>
          ) : messages.length === 0 ? (
            <p className="text-muted">아직 대화가 없어요. 먼저 말을 걸어보세요.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {messages.map((m) => {
                const mine = m.member_id === member.id;
                const day = toDateKey(new Date(m.created_at));
                const showDay = day !== lastDay;
                lastDay = day;
                return (
                  <li key={m.id} className="flex flex-col gap-3">
                    {showDay && (
                      <p className="self-center text-sm text-muted">{dateHeading(day)}</p>
                    )}
                    <div className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                      {!mine && <Avatar name={m.name} url={m.avatar_url} size={32} />}
                      <div className={`flex min-w-0 max-w-[78%] flex-col ${mine ? "items-end" : ""}`}>
                        {!mine && <span className="mb-0.5 text-sm text-muted">{m.name}</span>}
                        <div
                          className={`wob min-w-0 border-line px-3 py-2 break-words whitespace-pre-wrap ${
                            mine ? "bg-hl text-on-hl" : "bg-surface-2"
                          }`}
                        >
                          {m.image_url && (
                            <button
                              type="button"
                              className="block cursor-zoom-in"
                              aria-label="사진 크게 보기"
                              onClick={() => setViewing(m.image_url)}
                            >
                              {/* 올릴 때 이미 줄여서 저장한 사진이라 next/image가 필요 없다 */}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={m.image_url}
                                alt="올린 사진"
                                loading="lazy"
                                onLoad={scrollToBottom}
                                className="max-h-64 max-w-full rounded-lg"
                              />
                            </button>
                          )}
                          {m.body && <span className={m.image_url ? "mt-1 block" : ""}>{m.body}</span>}
                        </div>
                      </div>
                      <span className="shrink-0 text-xs text-muted">{timeOf(m.created_at)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {photo && (
          <div className="mt-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.preview} alt="올릴 사진 미리보기" className="h-14 w-14 rounded-lg object-cover" />
            <button type="button" className="btn btn-soft h-9" onClick={() => setPhoto(null)}>
              사진 빼기
            </button>
          </div>
        )}
        {error && (
          <p className="mt-2 text-danger" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={submit} className="mt-3 flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void pickPhoto(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <IconButton
            icon={ImageIcon}
            aria-label="사진 고르기"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          />
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="메시지 쓰기"
            maxLength={1000}
            aria-label="메시지"
            className="field"
          />
          <IconButton
            icon={SendIcon}
            type="submit"
            variant="primary"
            aria-label="보내기"
            disabled={busy || (!text.trim() && !photo)}
          />
        </form>
      </div>
      {viewing && <ImageViewer src={viewing} onClose={() => setViewing(null)} />}
    </Sheet>
  );
}
