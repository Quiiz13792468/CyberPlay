"use client";

import { timeLabel } from "@/lib/dates";
import type { GameEvent } from "@/types/planner";

interface Props {
  event: GameEvent;
  isMine: boolean;
  onClick?: () => void;
}

export default function EventChip({ event, isMine, onClick }: Props) {
  const time = timeLabel(event.start_time, event.end_time);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      title={`[${event.member.name}] ${event.game.name}${time ? ` ${time}` : " (종일)"}`}
      className={`block w-full truncate rounded px-1.5 py-1 text-left text-[15px] leading-tight ${
        isMine ? "cursor-pointer hover:opacity-80" : "cursor-default"
      }`}
      style={{
        backgroundColor: `${event.game.color}1a`,
        borderLeft: `3px solid ${event.game.color}`,
      }}
    >
      <span className="font-semibold">[{event.member.name}]</span> {event.game.name}
    </button>
  );
}
