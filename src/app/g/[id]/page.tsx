"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import {
  CalendarPlusIcon,
  CheckIcon,
  ChevronLeftIcon,
  LinkIcon,
  MessageCircleIcon,
  UsersIcon,
} from "@animateicons/react/lucide";
import AdSlot from "@/components/AdSlot";
import Calendar from "@/components/Calendar";
import ChatModal from "@/components/ChatModal";
import DayDetail from "@/components/DayDetail";
import EventModal, { type SaveInput } from "@/components/EventModal";
import GameFilter from "@/components/GameFilter";
import IconButton, { Button } from "@/components/IconButton";
import MatchList from "@/components/MatchList";
import MemberListModal from "@/components/MemberListModal";
import NicknameGate from "@/components/NicknameGate";
import ProfileButton from "@/components/ProfileButton";
import ProfileModal from "@/components/ProfileModal";
import SetupNotice from "@/components/SetupNotice";
import StatusScreen, { Loading } from "@/components/StatusScreen";
import { useEvents } from "@/features/useEvents";
import { useGames } from "@/features/useGames";
import { useHolidays } from "@/features/useHolidays";
import { fetchGroup, isGroupMember, joinGroup } from "@/features/useGroups";
import { useMember } from "@/features/useMember";
import { dateHeading, monthGrid, toDateKey } from "@/lib/dates";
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
  const [showChat, setShowChat] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const cells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);
  const { member, loaded, register, logout, updateAvatar } = useMember();
  const holidays = useHolidays();
  const { games, addGame } = useGames(membership === "member" ? groupId : null);
  const { events, loading, addEvents, updateEvent, deleteEvent } = useEvents(
    membership === "member" ? groupId : null,
    toDateKey(cells[0]),
    toDateKey(cells[cells.length - 1])
  );

  useEffect(() => {
    void fetchGroup(groupId).then(setGroup);
  }, [groupId]);

  useEffect(() => {
    if (!member) return;
    void isGroupMember(groupId, member.id).then((ok) => setMembership(ok ? "member" : "none"));
  }, [groupId, member]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const ev of events) c[ev.game_id] = (c[ev.game_id] ?? 0) + 1;
    return c;
  }, [events]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, GameEvent[]>();
    for (const ev of events) {
      if (filter !== "all" && ev.game_id !== filter) continue;
      map.set(ev.date, [...(map.get(ev.date) ?? []), ev]);
    }
    return map;
  }, [events, filter]);

  if (!isSupabaseConfigured) return <SetupNotice />;
  if (!loaded) return null;
  if (!member) return <NicknameGate onSubmit={register} />;
  if (group === "loading" || membership === "loading") return <Loading />;
  if (!group) return <StatusScreen title="모임을 찾을 수 없어요" home />;

  if (membership === "none") {
    return (
      <StatusScreen title={`${group.name}에 들어갈까요?`} home>
        <Button
          variant="primary"
          onClick={async () => {
            await joinGroup(group.id, member.id);
            setMembership("member");
          }}
          className="mt-6 h-13 w-full text-base"
        >
          참여하기
        </Button>
      </StatusScreen>
    );
  }

  const moveMonth = (delta: number) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  const selectDate = (key: string) => {
    setSelectedDate(key);
    const [y, m] = key.split("-").map(Number);
    if (y !== cursor.year || m - 1 !== cursor.month) setCursor({ year: y, month: m - 1 });
  };

  const handleSave = async ({ dates, ...input }: SaveInput) => {
    if (!modal) return;
    if (modal.event) {
      await updateEvent(modal.event.id, input);
    } else {
      await addEvents(
        dates.map((date) => ({ ...input, group_id: group.id, member_id: member.id, date }))
      );
    }
  };

  const handleJoin = (ev: GameEvent) =>
    addEvents([
      {
        group_id: group.id,
        member_id: member.id,
        game_id: ev.game_id,
        date: ev.date,
        start_time: ev.start_time,
        end_time: ev.end_time,
      },
    ]);

  const shareInvite = async () => {
    const url = `${window.location.origin}/invite/${group.invite_code}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: `${group.name} 모임 초대`, url });
        return;
      } catch {
        // 공유 창을 닫으면 복사로 넘어간다
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("아래 링크를 복사해서 친구에게 보내주세요:", url);
    }
  };

  return (
    <div className="mx-auto min-h-dvh max-w-[1600px] px-3 pb-28 sm:px-6 lg:pb-12">
      <header className="flex flex-wrap items-center gap-2 py-4 sm:flex-nowrap">
        <Link href="/" className="btn btn-soft btn-icon" aria-label="내 모임으로">
          <ChevronLeftIcon size={18} />
        </Link>
        <h1 className="reveal min-w-0 flex-1 max-sm:basis-[calc(100%-3.25rem)] text-xl font-bold tracking-tight sm:text-3xl">
          <span className="truncate">{group.name}</span>
        </h1>
        <IconButton icon={UsersIcon} aria-label="멤버" onClick={() => setShowMembers(true)} />
        <IconButton icon={MessageCircleIcon} aria-label="채팅" onClick={() => setShowChat(true)} />
        <IconButton
          icon={copied ? CheckIcon : LinkIcon}
          label={copied ? "복사됨" : "초대"}
          variant="accent"
          onClick={shareInvite}
        />
        <ProfileButton member={member} compact onClick={() => setShowProfile(true)} />
      </header>

      <GameFilter games={games} value={filter} onChange={setFilter} counts={counts} />

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 min-[1600px]:grid-cols-[minmax(0,1fr)_380px] min-[1600px]:items-start">
        <div className="min-w-0">
          <Calendar
            year={cursor.year}
            month={cursor.month}
            cells={cells}
            eventsByDate={eventsByDate}
            holidays={holidays}
            selectedDate={selectedDate}
            onSelectDate={selectDate}
            onPrev={() => moveMonth(-1)}
            onNext={() => moveMonth(1)}
            onToday={() => selectDate(toDateKey(new Date()))}
          />
          {loading && (
            <p className="mt-2 text-center text-sm text-muted" role="status">
              불러오는 중
            </p>
          )}
        </div>

        <aside className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-2 lg:max-[1599px]:items-start min-[1600px]:flex min-[1600px]:flex-col min-[1600px]:sticky min-[1600px]:top-4">
          <DayDetail
            dateKey={selectedDate}
            holiday={holidays[selectedDate]}
            events={eventsByDate.get(selectedDate) ?? []}
            memberId={member.id}
            onAdd={() => setModal({ dateKey: selectedDate, event: null })}
            onEdit={(ev) => setModal({ dateKey: ev.date, event: ev })}
            onJoin={handleJoin}
          />
          <MatchList month={cursor.month} eventsByDate={eventsByDate} onSelectDate={selectDate} />
        </aside>
      </div>

      <div className="mt-8">
        <AdSlot />
      </div>

      {/* 모바일: 엄지 닿는 곳에 등록 버튼 */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ground/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <IconButton
          icon={CalendarPlusIcon}
          label={`${dateHeading(selectedDate)} 일정 추가`}
          variant="primary"
          className="h-13 w-full text-base"
          onClick={() => setModal({ dateKey: selectedDate, event: null })}
        />
      </div>

      {showMembers && (
        <MemberListModal
          groupId={group.id}
          groupName={group.name}
          myMemberId={member.id}
          onClose={() => setShowMembers(false)}
        />
      )}

      {showChat && (
        <ChatModal
          groupId={group.id}
          groupName={group.name}
          member={member}
          onClose={() => setShowChat(false)}
        />
      )}

      {showProfile && (
        <ProfileModal
          member={member}
          onUpdateAvatar={updateAvatar}
          onLogout={logout}
          onClose={() => setShowProfile(false)}
        />
      )}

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
