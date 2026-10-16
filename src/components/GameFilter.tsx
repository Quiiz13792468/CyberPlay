"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Game } from "@/types/planner";

interface Props {
  games: Game[];
  /** 'all' 또는 game id */
  value: string;
  onChange: (value: string) => void;
  /** 보이는 범위의 게임별 일정 수 (필터 적용 전) */
  counts: Record<string, number>;
}

/** 선택 표시가 고른 칩 아래로 미끄러져 따라간다 (Tween UI Sliding Tabs 방식, CSS만 사용) */
export default function GameFilter({ games, value, onChange, counts }: Props) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-value="${value}"]`);
    if (!el) return;
    setPill({ left: el.offsetLeft, width: el.offsetWidth });
    el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [value, games, counts]);

  const options = [{ id: "all", name: "전체", color: "" }, ...games];

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="게임 필터"
      className="no-scrollbar relative flex gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1 shadow-card"
    >
      {pill && (
        <span
          aria-hidden
          className="absolute top-1 bottom-1 rounded-full border-2 border-pencil bg-hl transition-[left,width] duration-500 ease-expo"
          style={{ left: pill.left, width: pill.width }}
        />
      )}
      {options.map((g) => {
        const active = value === g.id;
        const count = g.id === "all" ? total : counts[g.id];
        return (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-value={g.id}
            onClick={() => onChange(g.id)}
            className={`relative z-10 flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 active:scale-95 ${
              active ? "text-on-hl" : "text-ink hover:bg-surface-2"
            }`}
          >
            {g.color && (
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.color }} />
            )}
            {g.name}
            {count > 0 && <span className="opacity-55">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
