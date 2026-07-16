"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import AdSlot from "@/components/AdSlot";
import Calendar from "@/components/Calendar";
import DayDetail from "@/components/DayDetail";
import EventModal from "@/components/EventModal";
import GameFilter from "@/components/GameFilter";
import MemberListModal from "@/components/MemberListModal";
import NicknameGate from "@/components/NicknameGate";
import SetupNotice from "@/components/SetupNotice";
import { useEvents } from "@/features/useEvents";
import { useGames } from "@/features/useGames";
import { fetchGroup, isGroupMember, joinGroup } from "@/features/useGroups";
import { useMember } from "@/features/useMember";
import { toDateKey } from "@/lib/dates";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { GameEvent, Group } from "@/types/planner";

interface ModalState {
  dateKey: string;
  event: GameEvent | null;
}

export default function GroupPlannerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: groupId } = use(params);
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [filter, setFilter] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string>(toDateKey(today));
  const [modal, setModal] = useState<ModalState | null>(null);
  const [group, setGroup] = useState<Group | null | "loading">("loading");
  const [membership, setMembership] = useState<"loading" | "member" | "none">("loading");
  const [copied, setCopied] = useState(false);
  const [showMembers, setShowMembers] = useState(false);

  const { member, loaded, register, logout } = useMember();
  const { games, addGame } = useGames(membership === "member" ? groupId : null);
  const { events, loading, addEvent, updateEvent, deleteEvent } = useEvents(
    membership === "member" ? groupId : null,
    cursor.year,
    cursor.month
  );

  useEffect(() => {
    void fetchGroup(groupId).then(setGroup);
  }, [groupId]);

  useEffect(() => {
    if (!member) return;
    void isGroupMember(groupId, member.id).then((ok) =>
      setMembership(ok ? "member" : "none")
    );
  }, [groupId, member]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const ev of events) c[ev.game_id] = (c[ev.game_id] ?? 0) + 1;
    return c;
  }, [events]);

  const filteredEvents = useMemo(
    () => (filter === "all" ? events : events.filter((ev) => ev.game_id === filter)),
    [events, filter]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, GameEvent[]>();
    for (const ev of filteredEvents) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [filteredEvents]);

  if (!isSupabaseConfigured) return <SetupNotice />;
  if (!loaded) return null;
  if (!member) return <NicknameGate onSubmit={register} />;

  if (group === "loading" || membership === "loading") {
    return <p className="py-20 text-center text-sm text-slate-400">불러오는 중...</p>;
  }

  if (!group) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow-lg">
          <p className="font-semibold">모임을 찾을 수 없어요.</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            홈으로 이동
          </Link>
        </div>
      </main>
    );
  }

  if (membership === "none") {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow-lg">
          <p className="text-2xl">🎮</p>
          <p className="mt-2 font-semibold">
            <span className="text-indigo-600">{group.name}</span> 모임에 참여할까요?
          </p>
          <button
            type="button"
            onClick={async () => {
              await joinGroup(group.id, member.id);
              setMembership("member");
            }}
            className="mt-4 w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            참여하기
          </button>
          <Link href="/" className="mt-3 inline-block text-sm text-slate-400 hover:underline">
            홈으로 이동
          </Link>
        </div>
      </main>
    );
  }

  const moveMonth = (delta: number) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  const handleSave = async (input: {
    game_id: string;
    start_time: string | null;
    end_time: string | null;
  }) => {
    if (!modal) return;
    if (modal.event) {
      await updateEvent(modal.event.id, input);
    } else {
      await addEvent({ ...input, group_id: group.id, member_id: member.id, date: modal.dateKey });
    }
  };

  const copyInviteLink = async () => {
    const url = `${window.location.origin}/invite/${group.invite_code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("아래 링크를 복사해서 친구에게 보내주세요:", url);
    }
  };

  return (
    <div className="mx-auto min-h-dvh max-w-7xl px-3 pb-10 sm:px-6">
      {/* 헤더 */}
      <header className="flex items-center justify-between gap-2 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/"
            className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            title="홈으로"
          >
            🏠 홈
          </Link>
          <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-2xl">
            {group.name}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowMembers(true)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            title="멤버 목록"
          >
            👥 멤버
          </button>
          <button
            type="button"
            onClick={copyInviteLink}
            className="rounded-full border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-100"
            title="초대 링크 복사"
          >
            {copied ? "✅ 복사됨!" : "🔗 초대"}
          </button>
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
        </div>
      </header>

      {/* 게임 필터 */}
      <GameFilter games={games} value={filter} onChange={setFilter} counts={counts} />

      {/* 달력 + 일자별 스케줄: PC는 좌우 배치, 모바일은 상하 배치 */}
      <div className="mt-3 lg:grid lg:grid-cols-[1fr_320px] lg:items-start lg:gap-4">
        <div>
          <Calendar
            year={cursor.year}
            month={cursor.month}
            eventsByDate={eventsByDate}
            selectedDate={selectedDate}
            memberId={member.id}
            onSelectDate={setSelectedDate}
            onEventClick={(ev) => setModal({ dateKey: ev.date, event: ev })}
            onPrev={() => moveMonth(-1)}
            onNext={() => moveMonth(1)}
            onToday={() => {
              const now = new Date();
              setCursor({ year: now.getFullYear(), month: now.getMonth() });
              setSelectedDate(toDateKey(now));
            }}
          />
          {loading && (
            <p className="mt-2 text-center text-xs text-slate-400">불러오는 중...</p>
          )}
        </div>

        {/* 선택한 날짜 상세 (PC: 달력 오른쪽, 모바일: 달력 아래) */}
        <div className="mt-4 lg:sticky lg:top-4 lg:mt-0">
          <DayDetail
            dateKey={selectedDate}
            events={eventsByDate.get(selectedDate) ?? []}
            memberId={member.id}
            onAdd={() => setModal({ dateKey: selectedDate, event: null })}
            onEdit={(ev) => setModal({ dateKey: ev.date, event: ev })}
          />
        </div>
      </div>

      {/* 광고 */}
      <div className="mt-6">
        <AdSlot />
      </div>

      {/* 멤버 목록 모달 */}
      {showMembers && (
        <MemberListModal
          groupId={group.id}
          groupName={group.name}
          myMemberId={member.id}
          onClose={() => setShowMembers(false)}
        />
      )}

      {/* 등록/수정 모달 */}
      {modal && (
        <EventModal
          dateKey={modal.dateKey}
          event={modal.event}
          games={games}
          addGame={addGame}
          onSave={handleSave}
          onDelete={modal.event ? () => deleteEvent(modal.event!.id) : undefined}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
