"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@animateicons/react/lucide";
import { toDateKey, WEEKDAYS } from "@/lib/dates";
import { groupByGame } from "@/lib/match";
import type { GameEvent } from "@/types/planner";
import IconButton, { Button } from "./IconButton";

interface Props {
  year: number;
  /** 0-11 */
  month: number;
  cells: Date[];
  eventsByDate: Map<string, GameEvent[]>;
  /** { 'YYYY-MM-DD': 공휴일 이름 } */
  holidays: Record<string, string>;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

const MAX_SLOTS = 3;

export default function Calendar({
  year,
  month,
  cells,
  eventsByDate,
  holidays,
  selectedDate,
  onSelectDate,
  onPrev,
  onNext,
  onToday,
}: Props) {
  const todayKey = toDateKey(new Date());
  // 달 넘김 방향: 다음 달이면 오른쪽에서, 이전 달이면 왼쪽에서 밀려 들어온다
  const [dir, setDir] = useState(1);
  const go = (d: number, fn: () => void) => () => {
    setDir(d);
    fn();
  };

  return (
    <section className="panel p-3 sm:p-5" aria-label={`${year}년 ${month + 1}월 달력`}>
      <div className="mb-4 flex items-end justify-between gap-3 px-1">
        <h2 className="reveal text-4xl leading-none font-bold tracking-tight sm:text-6xl">
          <span key={`${year}-${month}`}>
            {month + 1}월
            <span className="ml-2 text-lg font-semibold text-muted sm:text-2xl">{year}</span>
          </span>
        </h2>
        <div className="flex gap-1.5">
          <IconButton icon={ChevronLeftIcon} aria-label="이전 달" onClick={go(-1, onPrev)} />
          <Button onClick={go(1, onToday)}>오늘</Button>
          <IconButton icon={ChevronRightIcon} aria-label="다음 달" onClick={go(1, onNext)} />
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-xs font-semibold text-muted sm:text-sm">
        {WEEKDAYS.map((d, i) => (
          <div key={d} className={i === 0 ? "text-danger" : ""}>
            {d}
          </div>
        ))}
      </div>

      <div
        key={`${year}-${month}`}
        className="slide-in grid grid-cols-7 gap-1"
        style={{ "--dir": dir } as React.CSSProperties}
      >
        {cells.map((cell, idx) => {
          const key = toDateKey(cell);
          const inMonth = cell.getMonth() === month;
          const isToday = key === todayKey;
          const isSelected = key === selectedDate;
          const holiday = holidays[key];
          const slots = groupByGame(eventsByDate.get(key) ?? []);
          const best = slots[0]?.people ?? 0;

          return (
            <button
              type="button"
              key={key}
              onClick={() => onSelectDate(key)}
              aria-pressed={isSelected}
              aria-label={`${cell.getMonth() + 1}월 ${cell.getDate()}일${holiday ? `, ${holiday}` : ""}, 일정 ${slots.length}개`}
              style={{ "--i": (idx % 7) + Math.floor(idx / 7) } as React.CSSProperties}
              className={`cell-in wob group relative flex min-h-16 cursor-pointer flex-col items-stretch rounded-2xl border p-1.5 text-left transition-[background-color,border-color,box-shadow,scale,opacity] duration-300 ease-snap active:scale-[0.96] sm:min-h-32 sm:p-2 ${
                isSelected
                  ? "border-brand bg-surface shadow-card ring-4 ring-brand/15"
                  : inMonth
                    ? "border-transparent bg-surface-2 hover:border-line hover:bg-surface hover:shadow-card"
                    : "border-transparent opacity-35 hover:opacity-70"
              }`}
            >
              <span className="flex items-center justify-between">
                <span
                  className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-0 text-sm font-semibold sm:h-8 sm:min-w-8 sm:px-1 sm:text-base ${
                    isToday
                      ? cell.getDay() === 0 || holiday
                        ? "breathe bg-surface text-danger"
                        : "breathe bg-brand text-on-brand"
                      : cell.getDay() === 0 || holiday
                        ? "text-danger"
                        : ""
                  }`}
                >
                  {cell.getDate()}
                </span>
                {best >= 2 && (
                  <span className="pop hidden rounded-full border border-on-accent/15 bg-accent px-2 py-0.5 text-xs font-bold text-on-accent sm:inline">
                    {best}명
                  </span>
                )}
              </span>

              {holiday && (
                <span className="hidden truncate px-1 text-left text-xs text-danger sm:block">{holiday}</span>
              )}

              {/* PC: 게임별 한 줄 */}
              <span className="mt-1 hidden flex-col gap-1 sm:flex">
                {slots.slice(0, MAX_SLOTS).map((s) => (
                  <span
                    key={s.game.id}
                    className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs leading-tight"
                    style={{ backgroundColor: `${s.game.color}22` }}
                    title={`${s.game.name} / ${s.events.map((e) => e.member.name).join(", ")}`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: s.game.color }}
                    />
                    <span className="line-clamp-2 break-keep">
                      <span className="font-semibold">{s.game.name}</span>{" "}
                      <span className="text-muted">{s.people}</span>
                    </span>
                  </span>
                ))}
                {slots.length > MAX_SLOTS && (
                  <span className="px-1.5 text-xs text-muted">+{slots.length - MAX_SLOTS}</span>
                )}
              </span>

              {/* 모바일: 게임 색 점 + 같이 할 수 있으면 형광 막대 */}
              {slots.length > 0 && (
                <span className="mt-auto mb-1.5 flex flex-wrap items-center gap-0.5 sm:hidden">
                  {slots.slice(0, 4).map((s) => (
                    <span
                      key={s.game.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: s.game.color }}
                    />
                  ))}
                </span>
              )}
              {best >= 2 && (
                <span className="pop absolute inset-x-2 bottom-1 h-[3px] rounded-full bg-brand sm:hidden" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
