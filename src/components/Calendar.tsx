"use client";

import { monthGrid, toDateKey, WEEKDAYS } from "@/lib/dates";
import type { GameEvent } from "@/types/planner";
import EventChip from "./EventChip";

interface Props {
  year: number;
  /** 0-11 */
  month: number;
  eventsByDate: Map<string, GameEvent[]>;
  selectedDate: string;
  memberId: string;
  onSelectDate: (dateKey: string) => void;
  onEventClick: (event: GameEvent) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

const MAX_CHIPS = 3;

export default function Calendar({
  year,
  month,
  eventsByDate,
  selectedDate,
  memberId,
  onSelectDate,
  onEventClick,
  onPrev,
  onNext,
  onToday,
}: Props) {
  const cells = monthGrid(year, month);
  const todayKey = toDateKey(new Date());

  const navBtn =
    "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100";

  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm sm:p-4">
      {/* 월 네비게이션 */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold sm:text-2xl">
          {year}년 {month + 1}월
        </h2>
        <div className="flex gap-1.5">
          <button type="button" className={navBtn} onClick={onPrev} aria-label="이전 달">
            ◀
          </button>
          <button type="button" className={navBtn} onClick={onToday}>
            오늘
          </button>
          <button type="button" className={navBtn} onClick={onNext} aria-label="다음 달">
            ▶
          </button>
        </div>
      </div>

      {/* PC에서 한 칸이 최소 120px이 되도록, 좁은 창에서는 달력만 가로 스크롤 */}
      <div className="overflow-x-auto">
        <div className="sm:min-w-[840px]">
      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 border-b border-slate-200 pb-1 text-center text-base font-semibold text-slate-500">
        {WEEKDAYS.map((d, i) => (
          <div key={d} className={i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : ""}>
            {d}
          </div>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7">
        {cells.map((cell) => {
          const key = toDateKey(cell);
          const inMonth = cell.getMonth() === month;
          const isToday = key === todayKey;
          const isSelected = key === selectedDate;
          const dayEvents = eventsByDate.get(key) ?? [];
          const extraCount = dayEvents.length - MAX_CHIPS;
          const dotColors = [...new Set(dayEvents.map((e) => e.game.color))].slice(0, 4);

          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDate(key)}
              onKeyDown={(e) => e.key === "Enter" && onSelectDate(key)}
              className={`min-h-16 cursor-pointer border-b border-r border-slate-100 p-1 transition last:border-r-0 sm:min-h-32 ${
                inMonth ? "" : "bg-slate-50 opacity-40"
              } ${isSelected ? "ring-2 ring-inset ring-indigo-400" : "hover:bg-slate-50"}`}
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-[15px] sm:text-lg ${
                  isToday
                    ? "bg-indigo-600 font-bold text-white"
                    : cell.getDay() === 0
                      ? "text-red-500"
                      : cell.getDay() === 6
                        ? "text-blue-500"
                        : "text-slate-700"
                }`}
              >
                {cell.getDate()}
              </span>

              {/* PC: 일정 칩 */}
              <div className="mt-0.5 hidden space-y-0.5 sm:block">
                {dayEvents.slice(0, MAX_CHIPS).map((ev) => (
                  <EventChip
                    key={ev.id}
                    event={ev}
                    isMine={ev.member_id === memberId}
                    onClick={() => (ev.member_id === memberId ? onEventClick(ev) : onSelectDate(key))}
                  />
                ))}
                {extraCount > 0 && (
                  <p className="px-1 text-sm text-slate-400">+{extraCount}개 더</p>
                )}
              </div>

              {/* 모바일: 게임 색상 점 */}
              {dayEvents.length > 0 && (
                <div className="mt-0.5 flex items-center gap-0.5 sm:hidden">
                  {dotColors.map((color) => (
                    <span
                      key={color}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <span className="text-[10px] text-slate-400">{dayEvents.length}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
        </div>
      </div>
    </div>
  );
}
