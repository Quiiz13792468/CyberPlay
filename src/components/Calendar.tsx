"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@animateicons/react/lucide";
import { toDateKey, WEEKDAYS } from "@/lib/dates";
import { groupByGame } from "@/lib/match";
import type { GameEvent } from "@/types/planner";
import IconButton from "./IconButton";

interface Props {
  year: number;
  /** 0-11 */
  month: number;
  cells: Date[];
  eventsByDate: Map<string, GameEvent[]>;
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
  selectedDate,
  onSelectDate,
  onPrev,
  onNext,
  onToday,
}: Props) {
  const todayKey = toDateKey(new Date());

  return (
    <section className="panel p-3 sm:p-5" aria-label={`${year}년 ${month + 1}월 달력`}>
      <div className="mb-4 flex items-end justify-between gap-3 px-1">
        <h2 className="text-4xl leading-none font-bold tracking-tight sm:text-6xl">
          {month + 1}월
          <span className="ml-2 text-lg font-semibold text-muted sm:text-2xl">{year}</span>
        </h2>
        <div className="flex gap-1.5">
          <IconButton icon={ChevronLeftIcon} aria-label="이전 달" onClick={onPrev} />
          <button type="button" className="btn btn-soft" onClick={onToday}>
            오늘
          </button>
          <IconButton icon={ChevronRightIcon} aria-label="다음 달" onClick={onNext} />
        </div>
      </div>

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
          const slots = groupByGame(eventsByDate.get(key) ?? []);
          const best = slots[0]?.people ?? 0;

          return (
            <button
              type="button"
              key={key}
              onClick={() => onSelectDate(key)}
              aria-pressed={isSelected}
              aria-label={`${cell.getMonth() + 1}월 ${cell.getDate()}일, 일정 ${slots.length}개`}
              className={`group relative flex min-h-16 flex-col items-stretch rounded-2xl p-1.5 text-left transition duration-300 ease-snap active:scale-[0.97] sm:min-h-32 sm:p-2 ${
                inMonth ? "bg-surface-2/60 hover:bg-surface-2" : "opacity-35 hover:opacity-60"
              } ${isSelected ? "ring-2 ring-ink" : ""}`}
            >
              <span className="flex items-center justify-between">
                <span
                  className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-semibold sm:h-8 sm:min-w-8 sm:text-base ${
                    isToday ? "bg-ink text-ground" : cell.getDay() === 0 ? "text-danger" : ""
                  }`}
                >
                  {cell.getDate()}
                </span>
                {best >= 2 && (
                  <span className="hidden rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent sm:inline">
                    {best}명
                  </span>
                )}
              </span>

              {/* PC: 게임별 한 줄 */}
              <span className="mt-1 hidden flex-col gap-1 sm:flex">
                {slots.slice(0, MAX_SLOTS).map((s) => (
                  <span
                    key={s.game.id}
                    className="flex items-center gap-1.5 truncate rounded-lg px-1.5 py-1 text-xs leading-tight"
                    style={{ backgroundColor: `${s.game.color}22` }}
                    title={`${s.game.name} · ${s.events.map((e) => e.member.name).join(", ")}`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: s.game.color }}
                    />
                    <span className="truncate">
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
                <span className="absolute inset-x-2 bottom-1 h-[3px] rounded-full bg-accent sm:hidden" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
