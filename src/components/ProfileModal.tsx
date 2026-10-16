"use client";

import { useRef, useState } from "react";
import { resizeImage } from "@/lib/image";
import type { Member } from "@/types/planner";
import Avatar from "./Avatar";
import { Button } from "./IconButton";
import Sheet from "./Sheet";

interface Props {
  member: Member;
  /** null이면 사진을 지운다 */
  onUpdateAvatar: (blob: Blob | null) => Promise<void>;
  onLogout: () => void;
  onClose: () => void;
}

/** 프로필 사진은 가운데를 정사각형으로 잘라 128px로 줄인다(보통 3~8KB) */
const AVATAR_SIDE = 128;

export default function ProfileModal({ member, onUpdateAvatar, onLogout, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await job();
    } catch {
      setError("바꾸지 못했어요. 사진 파일인지 확인하고 다시 시도해주세요.");
    } finally {
      setBusy(false);
    }
  };

  const pick = (file: File | undefined) => {
    if (!file) return;
    void run(async () => {
      const blob = await resizeImage(file, AVATAR_SIDE, { square: true, quality: 0.85 });
      await onUpdateAvatar(blob);
    });
  };

  return (
    <Sheet title="내 프로필" subtitle={member.name} onClose={onClose}>
      <div className="mt-6 flex flex-col items-center gap-4">
        <Avatar name={member.name} url={member.avatar_url} size={112} />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div className="flex gap-2">
          <Button variant="primary" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? "올리는 중" : "사진 바꾸기"}
          </Button>
          {member.avatar_url && (
            <Button disabled={busy} onClick={() => void run(() => onUpdateAvatar(null))}>
              사진 지우기
            </Button>
          )}
        </div>
        {error && (
          <p className="text-danger" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="mt-8 flex gap-2">
        <Button
          disabled={busy}
          className="text-danger"
          onClick={() => {
            if (window.confirm("닉네임을 바꿀까요? 올린 일정은 그대로 남아요.")) onLogout();
          }}
        >
          닉네임 바꾸기
        </Button>
        <Button onClick={onClose} className="ml-auto">
          닫기
        </Button>
      </div>
    </Sheet>
  );
}
