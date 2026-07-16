"use client";

import { dateHeading, timeLabel } from "@/lib/dates";
import type { GameEvent } from "@/types/planner";

interface Props {
  dateKey: string;
  events: GameEvent[];
  memberId: string;
  onAdd: () => void;
  onEdit: (event: GameEvent) => void;
}

export default function DayDetail({ dateKey, events, memberId, onAdd, onEdit }: Props) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">{dateHeading(dateKey)}</h3>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          + 일정 등록
        </button>
      </div>

      {events.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          등록된 일정이 없어요. 게임 가능한 날이면 등록해보세요!
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {events.map((ev) => {
            const mine = ev.member_id === memberId;
            const time = timeLabel(ev.start_time, ev.end_time);
            return (
              <li key={ev.id} className="flex items-center gap-3 py-2.5">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: ev.game.color }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">
                    <span className="font-semibold">[{ev.member.name}]</span> {ev.game.name}
                  </p>
                  <p className="text-xs text-slate-500">{time || "종일 가능"}</p>
                </div>
                {mine && (
                  <button
                    type="button"
                    onClick={() => onEdit(ev)}
                    className="shrink-0 rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-600 transition hover:bg-slate-100"
                  >
                    수정
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
