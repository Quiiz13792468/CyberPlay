"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "./IconButton";
import Sheet from "./Sheet";

interface MemberRow {
  joined_at: string;
  member: { id: string; name: string };
}

interface Props {
  groupId: string;
  groupName: string;
  myMemberId: string;
  onClose: () => void;
}

export default function MemberListModal({ groupId, groupName, myMemberId, onClose }: Props) {
  const [rows, setRows] = useState<MemberRow[] | null>(null);

  useEffect(() => {
    if (!supabase) return;
    void supabase
      .from("group_members")
      .select("joined_at, member:members(id, name)")
      .eq("group_id", groupId)
      .order("joined_at")
      .then(({ data }) => setRows((data as unknown as MemberRow[]) ?? []));
  }, [groupId]);

  const joinedLabel = (iso: string) => {
    const d = new Date(iso);
    return `${d.getMonth() + 1}월 ${d.getDate()}일 참여`;
  };

  return (
    <Sheet
      title={rows ? `멤버 ${rows.length}명` : "멤버"}
      subtitle={groupName}
      onClose={onClose}
    >
      {rows === null ? (
        <p className="mt-6 text-muted">불러오는 중</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-muted">아직 멤버가 없어요.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-1">
          {rows.map((row, i) => (
            <li
              key={row.member.id}
              className="rise flex items-center gap-3 rounded-2xl p-2"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${
                  row.member.id === myMemberId ? "bg-brand text-on-brand" : "border border-line bg-surface-2"
                }`}
              >
                {row.member.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  {row.member.name}
                  {row.member.id === myMemberId && (
                    <span className="ml-1 text-sm font-normal text-muted">나</span>
                  )}
                </span>
                <span className="block text-sm text-muted">{joinedLabel(row.joined_at)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      <Button onClick={onClose} className="mt-6 w-full">
        닫기
      </Button>
    </Sheet>
  );
}
