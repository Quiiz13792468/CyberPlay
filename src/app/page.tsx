"use client";

import Link from "next/link";
import { useState } from "react";
import AdSlot from "@/components/AdSlot";
import NicknameGate from "@/components/NicknameGate";
import SetupNotice from "@/components/SetupNotice";
import { useMyGroups } from "@/features/useGroups";
import { useMember } from "@/features/useMember";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function HomePage() {
  const { member, loaded, register, logout } = useMember();
  const { groups, loading, createGroup } = useMyGroups(member?.id);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isSupabaseConfigured) return <SetupNotice />;
  if (!loaded) return null;
  if (!member) return <NicknameGate onSubmit={register} />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (name.length < 1 || name.length > 20) {
      setError("모임 이름은 1~20자로 입력해주세요.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await createGroup(name);
      setNewName("");
      setCreating(false);
    } catch {
      setError("모임 생성에 실패했어요. 잠시 후 다시 시도해주세요.");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto min-h-dvh max-w-lg px-4 pb-10">
      {/* 헤더 */}
      <header className="flex items-center justify-between py-5">
        <h1 className="text-2xl font-extrabold tracking-tight">🎮 CyberPlay</h1>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("닉네임을 변경할까요? (등록한 일정은 유지됩니다)")) logout();
          }}
          className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          title="닉네임 변경"
        >
          👤 {member.name}
        </button>
      </header>

      {/* 내 모임 리스트 */}
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">내 모임</h2>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + 새 모임
          </button>
        </div>

        {creating && (
          <form onSubmit={handleCreate} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="모임 이름 (예: 롤 5인방)"
              maxLength={20}
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={busy}
              className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              만들기
            </button>
          </form>
        )}
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

        {loading ? (
          <p className="mt-4 text-sm text-slate-400">불러오는 중...</p>
        ) : groups.length === 0 ? (
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            아직 참여한 모임이 없어요.
            <br />새 모임을 만들거나, 친구에게 받은 초대 링크로 참여해보세요.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {groups.map((g) => (
              <li key={g.id}>
                <Link
                  href={`/g/${g.id}`}
                  className="flex items-center justify-between rounded-lg px-2 py-3.5 transition hover:bg-slate-50"
                >
                  <span className="font-medium">📅 {g.name}</span>
                  <span className="text-slate-400">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 광고 */}
      <div className="mt-6">
        <AdSlot />
      </div>
    </div>
  );
}
