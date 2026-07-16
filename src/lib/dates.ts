export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 로컬 기준 'YYYY-MM-DD' */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** month: 0-11 */
export function monthRange(year: number, month: number): { from: string; to: string } {
  return {
    from: toDateKey(new Date(year, month, 1)),
    to: toDateKey(new Date(year, month + 1, 0)),
  };
}

/** 일요일 시작 월간 그리드. 해당 월을 덮는 주 수만큼만 반환한다. */
export function monthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const lastDate = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((first.getDay() + lastDate) / 7);
  const start = new Date(year, month, 1 - first.getDay());
  const cells: Date[] = [];
  for (let i = 0; i < weeks * 7; i++) {
    cells.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }
  return cells;
}

/** 'HH:MM:SS' | 'HH:MM' → 'HH:MM' */
export function formatTime(t: string | null): string {
  return t ? t.slice(0, 5) : "";
}

/** 시간 범위 라벨. 둘 다 없으면 빈 문자열(=종일) */
export function timeLabel(start: string | null, end: string | null): string {
  if (start && end) return `${formatTime(start)}~${formatTime(end)}`;
  if (start) return `${formatTime(start)}~`;
  if (end) return `~${formatTime(end)}`;
  return "";
}

export function dateHeading(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const day = WEEKDAYS[new Date(y, m - 1, d).getDay()];
  return `${m}월 ${d}일 (${day})`;
}
