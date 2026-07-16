"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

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
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">
            👥 멤버
            <span className="ml-2 text-sm font-normal text-slate-500">{groupName}</span>
          </h3>
          {rows && <span className="text-sm text-slate-400">{rows.length}명</span>}
        </div>

        {rows === null ? (
          <p className="mt-4 text-sm text-slate-400">불러오는 중...</p>
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">아직 멤버가 없어요.</p>
        ) : (
          <ul className="mt-3 max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {rows.map((row) => (
              <li key={row.member.id} className="flex items-center gap-3 py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                  {row.member.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {row.member.name}
                    {row.member.id === myMemberId && (
                      <span className="ml-1.5 rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-600">
                        나
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">{joinedLabel(row.joined_at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          닫기
        </button>
      </div>
    </div>
  );
}
