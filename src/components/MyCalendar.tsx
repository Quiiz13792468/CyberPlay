"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@animateicons/react/lucide";
import { useHolidays } from "@/features/useHolidays";
import { useMyEvents } from "@/features/useMyEvents";
import { dateHeading, monthGrid, timeLabel, toDateKey, WEEKDAYS } from "@/lib/dates";
import type { Group, MyEvent } from "@/types/planner";
import IconButton, { Button } from "./IconButton";

/** 모임 구분은 색과 모양을 함께 쓴다. 색만으로는 작은 점이 같아 보이고, 색을 구분 못 하는 사람도 있다 */
const COLORS = ["#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6", "#ef4444", "#84cc16", "#a16207"];
const SHAPES = [
  <circle key="c" cx="10" cy="10" r="7.5" />,
  <rect key="s" x="3" y="3" width="14" height="14" rx="2" />,
  <polygon key="t" points="10,2.5 18,17 2,17" />,
  <polygon key="d" points="10,1.5 18.5,10 10,18.5 1.5,10" />,
  <polygon key="r" points="10,1.5 12.6,7.4 19,8 14.2,12.2 15.6,18.5 10,15.2 4.4,18.5 5.8,12.2 1,8 7.4,7.4" />,
  <polygon key="h" points="10,1.5 17.4,5.75 17.4,14.25 10,18.5 2.6,14.25 2.6,5.75" />,
];

function GroupMark({ index, size }: { index: number; size: number }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
      fill={COLORS[index % COLORS.length]}
      stroke="var(--pencil)"
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      {SHAPES[index % SHAPES.length]}
    </svg>
  );
}

const MAX_ROWS = 3;

interface Props {
  memberId: string;
  /** 모임 순서가 곧 색과 모양 순서다 */
  groups: Group[];
}

/** 내가 속한 모든 모임에서 내가 참석하겠다고 올린 일정을 한 달력에 모아 보여준다 */
export default function MyCalendar({ memberId, groups }: Props) {
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedDate, setSelectedDate] = useState(toDateKey(today));
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const holidays = useHolidays();

  const cells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);
  const groupIds = useMemo(() => groups.map((g) => g.id), [groups]);
  const events = useMyEvents(memberId, groupIds, toDateKey(cells[0]), toDateKey(cells[cells.length - 1]));

  const indexOf = useMemo(() => new Map(groups.map((g, i) => [g.id, i])), [groups]);
  const eventsByDate = useMemo(() => {
    const map = new Map<string, MyEvent[]>();
    for (const ev of events) {
      if (hidden.has(ev.group_id)) continue;
      map.set(ev.date, [...(map.get(ev.date) ?? []), ev]);
    }
    return map;
  }, [events, hidden]);

  const todayKey = toDateKey(today);
  const { year, month } = cursor;
  const moveMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };
  const toggle = (id: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const selected = eventsByDate.get(selectedDate) ?? [];

  return (
    <section className="panel p-3 sm:p-5" aria-label="내가 참석하는 일정 달력">
      <div className="mb-3 flex items-end justify-between gap-3 px-1">
        <h2 className="text-3xl leading-none font-bold tracking-tight sm:text-5xl">
          {month + 1}월
          <span className="ml-2 text-lg font-semibold text-muted sm:text-2xl">{year}</span>
        </h2>
        <div className="flex gap-1.5">
          <IconButton icon={ChevronLeftIcon} aria-label="이전 달" onClick={() => moveMonth(-1)} />
          <Button
            onClick={() => {
              setCursor({ year: today.getFullYear(), month: today.getMonth() });
              setSelectedDate(todayKey);
            }}
          >
            오늘
          </Button>
          <IconButton icon={ChevronRightIcon} aria-label="다음 달" onClick={() => moveMonth(1)} />
        </div>
      </div>

      {/* 범례이면서 필터. 누르면 그 모임 일정을 숨기거나 다시 보인다 */}
      <ul className="mb-3 flex flex-wrap gap-1.5 px-1" aria-label="모임 표시 선택">
        {groups.map((g, i) => {
          const off = hidden.has(g.id);
          return (
            <li key={g.id}>
              <button
                type="button"
                aria-pressed={!off}
                onClick={() => toggle(g.id)}
                className={`inline-flex h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold transition-[opacity,scale] duration-300 ease-snap active:scale-95 ${
                  off ? "opacity-40" : ""
                }`}
              >
                <GroupMark index={i} size={16} />
                <span className={`truncate ${off ? "line-through" : ""}`}>{g.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-xs font-semibold text-muted sm:text-sm">
        {WEEKDAYS.map((d, i) => (
          <div key={d} className={i === 0 ? "text-danger" : ""}>
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const key = toDateKey(cell);
          const inMonth = cell.getMonth() === month;
          const isToday = key === todayKey;
          const isSelected = key === selectedDate;
          const holiday = holidays[key];
          const red = cell.getDay() === 0 || holiday;
          // 같은 모임의 일정은 한 줄로 합친다(색과 모양이 같으니 모임 단위로 보면 충분하다)
          const perGroup = new Map<string, number>();
          for (const ev of eventsByDate.get(key) ?? [])
            perGroup.set(ev.group_id, (perGroup.get(ev.group_id) ?? 0) + 1);
          const rows = [...perGroup].sort((a, b) => (indexOf.get(a[0]) ?? 0) - (indexOf.get(b[0]) ?? 0));

          return (
            <button
              type="button"
              key={key}
              onClick={() => setSelectedDate(key)}
              aria-pressed={isSelected}
              aria-label={`${cell.getMonth() + 1}월 ${cell.getDate()}일${holiday ? `, ${holiday}` : ""}, 내 일정 ${rows.length}개 모임`}
              className={`wob relative flex min-h-16 cursor-pointer flex-col items-stretch rounded-2xl border p-1.5 text-left transition-[background-color,border-color,box-shadow,scale,opacity] duration-300 ease-snap active:scale-[0.96] sm:min-h-28 sm:p-2 ${
                isSelected
                  ? "border-brand bg-surface shadow-card ring-4 ring-brand/15"
                  : inMonth
                    ? "border-transparent bg-surface-2 hover:border-line hover:bg-surface hover:shadow-card"
                    : "border-transparent opacity-35 hover:opacity-70"
              }`}
            >
              <span
                className={`inline-flex h-6 min-w-6 items-center justify-center self-start rounded-full px-0 text-sm font-semibold sm:h-8 sm:min-w-8 sm:px-1 sm:text-base ${
                  isToday
                    ? red
                      ? "bg-surface text-danger"
                      : "bg-brand text-on-brand"
                    : red
                      ? "text-danger"
                      : ""
                }`}
              >
                {cell.getDate()}
              </span>

              {/* PC: 모임마다 한 줄, 모양과 이름 */}
              <span className="mt-1 hidden flex-col gap-1 sm:flex">
                {rows.slice(0, MAX_ROWS).map(([gid, n]) => (
                  <span key={gid} className="flex items-center gap-1.5 text-xs leading-tight">
                    <GroupMark index={indexOf.get(gid) ?? 0} size={14} />
                    <span className="truncate font-semibold">{groups[indexOf.get(gid) ?? 0]?.name}</span>
                    {n > 1 && <span className="text-muted">{n}</span>}
                  </span>
                ))}
                {rows.length > MAX_ROWS && (
                  <span className="px-1 text-xs text-muted">+{rows.length - MAX_ROWS}</span>
                )}
              </span>

              {/* 모바일: 모양만 */}
              {rows.length > 0 && (
                <span className="mt-auto mb-0.5 flex flex-wrap items-center gap-0.5 sm:hidden">
                  {rows.slice(0, 4).map(([gid]) => (
                    <GroupMark key={gid} index={indexOf.get(gid) ?? 0} size={11} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t-2 border-dashed border-line px-1 pt-3" aria-live="polite">
        <h3 className="text-xl font-bold">
          {dateHeading(selectedDate)}
          {holidays[selectedDate] && <span className="ml-2 text-danger">{holidays[selectedDate]}</span>}
        </h3>
        {selected.length === 0 ? (
          <p className="mt-2 text-muted">이 날 참석하겠다고 한 일정이 없어요.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {selected.map((ev) => {
              const i = indexOf.get(ev.group_id) ?? 0;
              return (
                <li key={ev.id}>
                  <Link
                    href={`/g/${ev.group_id}`}
                    className="wob flex items-center gap-3 border-line bg-surface-2 px-3 py-2 hover:bg-surface"
                  >
                    <GroupMark index={i} size={22} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-bold">{groups[i]?.name}</span>
                      <span className="block truncate text-muted">
                        {ev.game.name} / {timeLabel(ev.start_time, ev.end_time) || "종일"}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
