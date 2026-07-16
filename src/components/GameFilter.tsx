"use client";

import type { Game } from "@/types/planner";

interface Props {
  games: Game[];
  /** 'all' 또는 game id */
  value: string;
  onChange: (value: string) => void;
  /** 현재 달 게임별 일정 수 (필터 적용 전) */
  counts: Record<string, number>;
}

export default function GameFilter({ games, value, onChange, counts }: Props) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
      active
        ? "border-slate-900 bg-slate-900 text-white"
        : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
    }`;

  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto py-1">
      <button type="button" className={chip(value === "all")} onClick={() => onChange("all")}>
        전체 {total > 0 && <span className="opacity-60">{total}</span>}
      </button>
      {games.map((g) => (
        <button
          key={g.id}
          type="button"
          className={chip(value === g.id)}
          onClick={() => onChange(g.id)}
        >
          <span
            className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
            style={{ backgroundColor: g.color }}
          />
          {g.name}
          {counts[g.id] > 0 && <span className="ml-1 opacity-60">{counts[g.id]}</span>}
        </button>
      ))}
    </div>
  );
}
