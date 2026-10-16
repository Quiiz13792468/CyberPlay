"use client";

import { fromDateKey, toDateKey, WEEKDAYS } from "@/lib/dates";
import { groupByGame } from "@/lib/match";
import type { GameEvent } from "@/types/planner";

interface Props {
  month: number;
  eventsByDate: Map<string, GameEvent[]>;
  onSelectDate: (dateKey: string) => void;
}

/** 이번 달에 두 명 이상 같은 게임을 올린 날 */
export default function MatchList({ month, eventsByDate, onSelectDate }: Props) {
  const todayKey = toDateKey(new Date());
  const matches = [...eventsByDate.entries()]
    .filter(([key]) => fromDateKey(key).getMonth() === month)
    .map(([key, evs]) => ({ key, slot: groupByGame(evs)[0] }))
    .filter((m) => m.slot && m.slot.people >= 2)
    .sort((a, b) => a.key.localeCompare(b.key));

  return (
    <section className="panel p-5 sm:p-6">
      <h3 className="text-2xl font-bold tracking-tight">같이 하는 날</h3>
      {matches.length === 0 ? (
        <p className="mt-3 text-muted">
          {month + 1}월에는 아직 겹치는 날이 없어요. 날짜를 골라 일정을 올리면 여기에 모여요.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-1">
          {matches.map(({ key, slot }, i) => {
            const d = fromDateKey(key);
            return (
              <li key={key} className="rise" style={{ animationDelay: `${i * 60}ms` }}>
                <button
                  type="button"
                  onClick={() => onSelectDate(key)}
                  className={`wob flex w-full items-center gap-4 border-transparent p-2 text-left transition duration-300 ease-snap hover:bg-surface-2 active:scale-[0.98] ${
                    key < todayKey ? "opacity-45" : ""
                  }`}
                >
                  <span className="w-12 shrink-0 text-center">
                    <span className="block text-3xl leading-none font-bold">{d.getDate()}</span>
                    <span className="text-xs text-muted">{WEEKDAYS[d.getDay()]}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {slot.game.name}{" "}
                      <span className="rounded-full bg-accent px-2 text-sm text-on-accent">
                        {slot.people}명
                      </span>
                    </span>
                    <span className="block truncate text-sm text-muted">
                      {[...new Set(slot.events.map((e) => e.member.name))].join(", ")}
                      {slot.overlap && ` / ${slot.overlap}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
