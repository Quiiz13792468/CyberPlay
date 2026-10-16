"use client";

import { useState } from "react";
import { CalendarPlusIcon, PencilIcon, UserPlusIcon } from "@animateicons/react/lucide";
import { dateHeading, timeLabel } from "@/lib/dates";
import { groupByGame } from "@/lib/match";
import type { GameEvent } from "@/types/planner";
import IconButton from "./IconButton";

interface Props {
  dateKey: string;
  events: GameEvent[];
  memberId: string;
  onAdd: () => void;
  onEdit: (event: GameEvent) => void;
  /** 다른 사람 일정과 같은 게임·시간으로 내 일정을 바로 만든다 */
  onJoin: (event: GameEvent) => Promise<void>;
}

export default function DayDetail({ dateKey, events, memberId, onAdd, onEdit, onJoin }: Props) {
  const slots = groupByGame(events);
  const [joining, setJoining] = useState<string | null>(null);

  const join = async (ev: GameEvent) => {
    setJoining(ev.id);
    try {
      await onJoin(ev);
    } finally {
      setJoining(null);
    }
  };

  return (
    <section className="panel p-5 sm:p-6" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <h3 className="reveal text-2xl font-bold tracking-tight">
          <span key={dateKey}>{dateHeading(dateKey)}</span>
        </h3>
        <IconButton icon={CalendarPlusIcon} label="일정 추가" variant="primary" onClick={onAdd} />
      </div>

      {slots.length === 0 ? (
        <p key={dateKey} className="rise mt-6 text-muted">아직 아무도 없어요. 이 날 게임할 수 있으면 먼저 올려보세요.</p>
      ) : (
        <div key={dateKey} className="mt-5 flex flex-col gap-3">
          {slots.map((slot, i) => {
            const iHaveIt = slot.events.some((e) => e.member_id === memberId);
            return (
              <article
                key={slot.game.id}
                className="rise rounded-2xl border border-line bg-surface-2 p-4"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <header className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: slot.game.color }}
                  />
                  <span className="min-w-0 flex-1 truncate text-lg font-bold">{slot.game.name}</span>
                  {slot.people >= 2 && (
                    <span className="pop rounded-full border border-on-accent/15 bg-accent px-2.5 py-0.5 text-sm font-bold text-on-accent">
                      {slot.people}명 가능
                    </span>
                  )}
                </header>
                {slot.people >= 2 && (
                  <p className="mt-1 text-sm text-muted">
                    {slot.overlap ? `다 같이 ${slot.overlap}` : "겹치는 시간이 없어요"}
                  </p>
                )}

                <ul className="mt-3 flex flex-col gap-1">
                  {slot.events.map((ev) => {
                    const mine = ev.member_id === memberId;
                    return (
                      <li key={ev.id} className="rise flex items-center gap-3 py-1">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                          style={{ backgroundColor: slot.game.color }}
                        >
                          {ev.member.name.slice(0, 1)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">
                            {ev.member.name}
                            {mine && <span className="ml-1 text-sm font-normal text-muted">나</span>}
                          </span>
                          <span className="block text-sm text-muted">
                            {timeLabel(ev.start_time, ev.end_time) || "종일"}
                          </span>
                        </span>
                        {mine ? (
                          <IconButton
                            icon={PencilIcon}
                            label="수정"
                            className="h-9"
                            onClick={() => onEdit(ev)}
                          />
                        ) : (
                          !iHaveIt && (
                            <IconButton
                              icon={UserPlusIcon}
                              label={joining === ev.id ? "추가 중" : "나도"}
                              variant="accent"
                              className="h-9"
                              disabled={joining !== null}
                              onClick={() => join(ev)}
                            />
                          )
                        )}
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
