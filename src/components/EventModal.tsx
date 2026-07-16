"use client";

import { useState } from "react";
import { dateHeading, formatTime } from "@/lib/dates";
import type { Game, GameEvent } from "@/types/planner";

const NEW_GAME = "__new__";

interface SaveInput {
  game_id: string;
  start_time: string | null;
  end_time: string | null;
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

export default function EventModal({
  dateKey,
  event,
  games,
  addGame,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [gameId, setGameId] = useState<string>(
    event?.game_id ?? games[0]?.id ?? NEW_GAME
  );
  const [newGameName, setNewGameName] = useState("");
  const [timed, setTimed] = useState(Boolean(event?.start_time || event?.end_time));
  const [start, setStart] = useState(formatTime(event?.start_time ?? null));
  const [end, setEnd] = useState(formatTime(event?.end_time ?? null));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (gameId === NEW_GAME && newGameName.trim().length === 0) {
      setError("게임 이름을 입력해주세요.");
      return;
    }
    // 종료 시간 미입력 시 그날 23:59까지로 자동 설정
    const resolvedEnd = timed && start && !end ? "23:59" : end;
    if (timed) {
      if (!start) {
        setError("시작 시간을 입력해주세요.");
        return;
      }
      if (start >= resolvedEnd) {
        setError("종료 시간은 시작 시간보다 늦어야 해요.");
        return;
      }
    }

    setBusy(true);
    try {
      let resolvedGameId = gameId;
      if (gameId === NEW_GAME) {
        const game = await addGame(newGameName);
        resolvedGameId = game.id;
      }
      await onSave({
        game_id: resolvedGameId,
        start_time: timed ? start : null,
        end_time: timed ? resolvedEnd : null,
      });
      onClose();
    } catch {
      setError("저장에 실패했어요. 잠시 후 다시 시도해주세요.");
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    if (!window.confirm("이 일정을 삭제할까요?")) return;
    setBusy(true);
    try {
      await onDelete();
      onClose();
    } catch {
      setError("삭제에 실패했어요.");
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
      >
        <h3 className="text-lg font-bold">
          {event ? "일정 수정" : "일정 등록"}
          <span className="ml-2 text-sm font-normal text-slate-500">{dateHeading(dateKey)}</span>
        </h3>

        {/* 게임 선택 */}
        <label className="mt-5 block text-sm font-semibold text-slate-700">
          게임
          <select
            value={gameId}
            onChange={(e) => setGameId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-indigo-500"
          >
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
            <option value={NEW_GAME}>➕ 새 게임 추가...</option>
          </select>
        </label>
        {gameId === NEW_GAME && (
          <input
            type="text"
            value={newGameName}
            onChange={(e) => setNewGameName(e.target.value)}
            placeholder="새 게임 이름 (예: 발로란트)"
            maxLength={30}
            autoFocus
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-indigo-500"
          />
        )}

        {/* 시간 (선택) */}
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={timed}
            onChange={(e) => setTimed(e.target.checked)}
            className="h-4 w-4 accent-indigo-600"
          />
          시간 지정 <span className="font-normal text-slate-400">(체크 안 하면 종일 가능)</span>
        </label>
        {timed && (
          <p className="mt-2 text-xs text-slate-400">종료 시간을 비우면 23:59까지로 등록돼요.</p>
        )}
        {timed && (
          <div className="mt-2 flex items-center gap-2">
            <input
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-indigo-500"
            />
            <span className="text-slate-400">~</span>
            <input
              type="time"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-indigo-500"
            />
          </div>
        )}

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

        {/* 버튼 */}
        <div className="mt-6 flex gap-2">
          {event && onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
            >
              삭제
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="ml-auto rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? "저장 중..." : event ? "수정" : "등록"}
          </button>
        </div>
      </form>
    </div>
  );
}
