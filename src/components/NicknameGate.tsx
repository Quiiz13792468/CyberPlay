"use client";

import { useState } from "react";

interface Props {
  onSubmit: (name: string) => Promise<unknown>;
}

export default function NicknameGate({ onSubmit }: Props) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 12) {
      setError("닉네임은 1~12자로 입력해주세요.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(trimmed);
    } catch {
      setError("등록에 실패했어요. 잠시 후 다시 시도해주세요.");
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg"
      >
        <h1 className="text-2xl font-bold">🎮 CyberPlay</h1>
        <p className="mt-2 text-sm text-slate-500">
          친구들과 게임할 수 있는 날을 공유해보세요.
          <br />
          사용할 닉네임을 입력하면 바로 시작됩니다.
        </p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="닉네임 (예: 진원)"
          maxLength={12}
          autoFocus
          className="mt-6 w-full rounded-lg border border-slate-300 px-4 py-3 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="mt-4 w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? "확인 중..." : "시작하기"}
        </button>
      </form>
    </main>
  );
}
