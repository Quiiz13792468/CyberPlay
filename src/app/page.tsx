"use client";

import { useMemo, useState } from "react";
import AdSlot from "@/components/AdSlot";
import Calendar from "@/components/Calendar";
import DayDetail from "@/components/DayDetail";
import EventModal from "@/components/EventModal";
import GameFilter from "@/components/GameFilter";
import NicknameGate from "@/components/NicknameGate";
import { useEvents } from "@/features/useEvents";
import { useGames } from "@/features/useGames";
import { useMember } from "@/features/useMember";
import { toDateKey } from "@/lib/dates";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { GameEvent } from "@/types/planner";

interface ModalState {
  dateKey: string;
  event: GameEvent | null;
}

export default function PlannerPage() {
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [filter, setFilter] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string>(toDateKey(today));
  const [modal, setModal] = useState<ModalState | null>(null);

  const { member, loaded, register, logout } = useMember();
  const { games, addGame } = useGames();
  const { events, loading, addEvent, updateEvent, deleteEvent } = useEvents(
    cursor.year,
    cursor.month
  );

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

  if (!isSupabaseConfigured) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="text-xl font-bold">⚙️ 설정이 필요해요</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Supabase 환경변수가 설정되지 않았습니다. 프로젝트 루트에{" "}
            <code className="rounded bg-slate-100 px-1">.env.local</code> 파일을 만들고{" "}
            <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를
            입력해주세요. 자세한 방법은 README.md를 참고하세요.
          </p>
        </div>
      </main>
    );
  }

  if (!loaded) return null;
  if (!member) return <NicknameGate onSubmit={register} />;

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
      await addEvent({ ...input, member_id: member.id, date: modal.dateKey });
    }
  };

  return (
    <div className="mx-auto min-h-dvh max-w-6xl px-3 pb-10 sm:px-6">
      {/* 헤더 */}
      <header className="flex items-center justify-between py-4">
        <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">🎮 CyberPlay</h1>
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
