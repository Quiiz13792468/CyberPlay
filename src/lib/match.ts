import type { Game, GameEvent } from "@/types/planner";

/** 하루 안에서 한 게임에 모인 일정 묶음 */
export interface GameSlot {
  game: Game;
  events: GameEvent[];
  /** 서로 다른 멤버 수 */
  people: number;
  /** 모두가 겹치는 시간. "종일" | "HH:MM–HH:MM" | null(겹치는 시간 없음) */
  overlap: string | null;
}

/** 시간 미지정은 종일(00:00~24:00)로 보고 교집합을 구한다. */
export function overlapLabel(events: Pick<GameEvent, "start_time" | "end_time">[]): string | null {
  if (events.every((e) => !e.start_time && !e.end_time)) return "종일";
  let start = "00:00";
  let end = "24:00";
  for (const e of events) {
    const s = e.start_time?.slice(0, 5) || "00:00";
    const t = e.end_time?.slice(0, 5) || "24:00";
    if (s > start) start = s;
    if (t < end) end = t;
  }
  return start < end ? `${start}–${end}` : null;
}

/** 같은 날 일정을 게임별로 묶는다. 사람 많은 게임이 앞. */
export function groupByGame(events: GameEvent[]): GameSlot[] {
  const map = new Map<string, GameEvent[]>();
  for (const ev of events) map.set(ev.game_id, [...(map.get(ev.game_id) ?? []), ev]);
  return [...map.values()]
    .map((list) => ({
      game: list[0].game,
      events: list,
      people: new Set(list.map((e) => e.member_id)).size,
      overlap: overlapLabel(list),
    }))
    .sort((a, b) => b.people - a.people);
}

/** 그날 가장 많이 모이는 게임의 인원. 2명 이상이면 "같이 할 수 있는 날" */
export function bestPeople(events: GameEvent[]): number {
  return groupByGame(events)[0]?.people ?? 0;
}
