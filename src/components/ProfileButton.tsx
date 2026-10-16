"use client";

import type { Member } from "@/types/planner";
import Avatar from "./Avatar";

interface Props {
  member: Member;
  onClick: () => void;
  /** true면 좁은 화면에서는 사진만 보인다 */
  compact?: boolean;
}

/** 헤더의 내 프로필 버튼: 프로필 사진(없으면 첫 글자)과 닉네임 */
export default function ProfileButton({ member, onClick, compact }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="내 프로필"
      aria-label={`내 프로필, ${member.name}`}
      className={`btn btn-soft gap-2 ${compact ? "px-2 sm:px-4" : "px-3 sm:px-4"}`}
    >
      <Avatar name={member.name} url={member.avatar_url} size={28} />
      <span className={compact ? "hidden sm:inline" : ""}>{member.name}</span>
    </button>
  );
}
