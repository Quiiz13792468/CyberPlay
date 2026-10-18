"use client";

import { useState } from "react";
import { dateHeading, formatTime, fromDateKey, weekOf, WEEKDAYS } from "@/lib/dates";
import type { Game, GameEvent } from "@/types/planner";
import { Button } from "./IconButton";
import Sheet from "./Sheet";

const NEW_GAME = "__new__";

/** 시간 프리셋. null이면 종일 */
const PRESETS: { label: string; range: [string, string] | null }[] = [
  { label: "종일", range: null },
  { label: "오후", range: ["13:00", "18:00"] },
  { label: "저녁", range: ["19:00", "23:00"] },
  { label: "밤", range: ["21:00", "23:59"] },
];
const CUSTOM = "직접";

export interface SaveInput {
  game_id: string;
  start_time: string | null;
  end_time: string | null;
  /** 신규 등록일 때만: 같은 내용으로 올릴 날짜들 */
  dates: string[];
}

interface Props {
  dateKey: string;
  /** null이면 신규 등록, 있으면 수정 모드 */
  event: GameEvent | null;
  games: Game[];
  addGame: (name: string) => Promise<Game>;
  onSave: (input: SaveInput) => Promise<void>;
  onDelete?: () => Promise<void>;
  onClose: () => void;
}

function initialPreset(event: GameEvent | null): string {
  if (!event?.start_time && !event?.end_time) return "종일";
  const s = formatTime(event?.start_time ?? null);
  const e = formatTime(event?.end_time ?? null);
  return PRESETS.find((p) => p.range?.[0] === s && p.range?.[1] === e)?.label ?? CUSTOM;
}

export default function EventModal({
  dateKey,
  event,
  games,
  addGame,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [gameId, setGameId] = useState<string>(event?.game_id ?? games[0]?.id ?? NEW_GAME);
  const [newGameName, setNewGameName] = useState("");
  const [preset, setPreset] = useState(initialPreset(event));
  const [start, setStart] = useState(formatTime(event?.start_time ?? null));
  const [end, setEnd] = useState(formatTime(event?.end_time ?? null));
  const [dates, setDates] = useState<string[]>([dateKey]);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleDate = (key: string) =>
    setDates((prev) =>
      prev.includes(key) ? (prev.length > 1 ? prev.filter((d) => d !== key) : prev) : [...prev, key]
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (gameId === NEW_GAME && newGameName.trim().length === 0) {
      setError("게임 이름을 입력해주세요.");
      return;
    }

    let range: [string, string] | null;
    if (preset === CUSTOM) {
      if (!start) {
        setError("시작 시간을 입력해주세요.");
        return;
      }
      // 종료 시간 미입력 시 그날 23:59까지로 자동 설정
      const resolvedEnd = end || "23:59";
      if (start >= resolvedEnd) {
        setError("끝나는 시간은 시작보다 늦어야 해요.");
        return;
      }
      range = [start, resolvedEnd];
    } else {
      range = PRESETS.find((p) => p.label === preset)?.range ?? null;
    }

    setBusy(true);
    try {
      const resolvedGameId = gameId === NEW_GAME ? (await addGame(newGameName)).id : gameId;
      await onSave({
        game_id: resolvedGameId,
        start_time: range?.[0] ?? null,
        end_time: range?.[1] ?? null,
        dates: [...dates].sort(),
      });
      onClose();
    } catch {
      setError("저장하지 못했어요. 잠시 후 다시 시도해주세요.");
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    try {
      await onDelete();
      onClose();
    } catch {
      setError("삭제하지 못했어요.");
      setBusy(false);
    }
  };

  return (
    <Sheet
      title={event ? "일정 고치기" : "게임할 수 있어요"}
      subtitle={dateHeading(dateKey)}
      onClose={onClose}
      tall
    >
      <form
        onSubmit={handleSubmit}
        className="stagger mt-6 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain pr-1.5 pb-1.5"
      >
        <fieldset>
          <legend className="mb-2 font-semibold">어떤 게임</legend>
          <div className="flex flex-wrap gap-2">
            {games.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={gameId === g.id}
                className="chip"
                onClick={() => setGameId(g.id)}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.color }} />
                {g.name}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={gameId === NEW_GAME}
              className="chip border-dashed"
              onClick={() => setGameId(NEW_GAME)}
            >
              + 새 게임
            </button>
          </div>
          {gameId === NEW_GAME && (
            <input
              type="text"
              value={newGameName}
              onChange={(e) => setNewGameName(e.target.value)}
              placeholder="게임 이름 (예: 발로란트)"
              maxLength={30}
              autoFocus
              className="field mt-3"
            />
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-semibold">언제</legend>
          <div className="flex flex-wrap gap-2">
            {[...PRESETS.map((p) => p.label), CUSTOM].map((label) => {
              const range = PRESETS.find((p) => p.label === label)?.range;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={preset === label}
                  className="chip"
                  onClick={() => setPreset(label)}
                >
                  {label}
                  {range && <span className="opacity-60">{range[0].slice(0, 2)}–{range[1].slice(0, 2)}</span>}
                </button>
              );
            })}
          </div>
          {preset === CUSTOM && (
            <>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="time"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  aria-label="시작 시간"
                  className="field"
                />
                <span className="text-muted">~</span>
                <input
                  type="time"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  aria-label="끝나는 시간"
                  className="field"
                />
              </div>
              <p className="mt-2 text-sm text-muted">끝나는 시간을 비우면 23:59까지로 올라가요.</p>
            </>
          )}
        </fieldset>

        {!event && (
          <fieldset>
            <legend className="mb-2 font-semibold">
              같은 주 다른 날도 <span className="font-normal text-muted">{dates.length}일</span>
            </legend>
            <div className="grid grid-cols-7 gap-1">
              {weekOf(dateKey).map((key) => {
                const d = fromDateKey(key);
                const on = dates.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleDate(key)}
                    className={`flex cursor-pointer flex-col items-center wob py-2.5 transition-[background-color,border-color,scale] duration-300 ease-snap active:scale-90 ${
                      on
                        ? "border-pencil bg-hl text-on-hl"
                        : "border-line bg-surface-2 text-ink hover:border-ink/30"
                    }`}
                  >
                    <span className="text-base font-bold">{WEEKDAYS[d.getDay()]}</span>
                    <span className="text-3xl leading-tight font-bold">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {error && (
          <p className="text-danger" role="alert">
            {error}
          </p>
        )}

        <div className="mt-auto flex gap-2">
          {event && onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className={`btn ${confirmDelete ? "border-transparent bg-danger text-white" : "btn-soft text-danger"}`}
            >
              {confirmDelete ? "한 번 더 누르면 삭제" : "삭제"}
            </button>
          )}
          <Button type="submit" variant="primary" disabled={busy} className="ml-auto px-6">
            {busy ? "저장 중" : event ? "저장" : dates.length > 1 ? `${dates.length}일 올리기` : "올리기"}
          </Button>
          <Button onClick={onClose} disabled={busy}>
            닫기
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
