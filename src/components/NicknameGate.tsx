"use client";

import { useState } from "react";
import { isValidPin } from "@/lib/pin";

interface Props {
  onSubmit: (name: string, pin: string) => Promise<unknown>;
  /** 초대 페이지 등에서 안내 문구를 바꿀 때 사용 */
  subtitle?: string;
}

export default function NicknameGate({ onSubmit, subtitle }: Props) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 12) {
      setError("닉네임은 1~12자로 입력해주세요.");
      return;
    }
    if (!isValidPin(pin)) {
      setError("비밀번호는 숫자 4자리로 입력해주세요.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(trimmed, pin);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "등록에 실패했어요. 잠시 후 다시 시도해주세요."
      );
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
          {subtitle ?? "친구들과 게임할 수 있는 날을 공유해보세요."}
          <br />
          닉네임과 4자리 비밀번호를 입력하면 시작됩니다.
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
        <input
          type="password"
          inputMode="numeric"
          pattern="\d*"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          placeholder="비밀번호 4자리 (숫자)"
          maxLength={4}
          className="mt-3 w-full rounded-lg border border-slate-300 px-4 py-3 text-base tracking-widest outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <p className="mt-2 text-xs text-slate-400">
          처음 쓰는 닉네임이면 이 비밀번호로 등록되고, 기존 닉네임은 비밀번호가 일치해야 사용할 수
          있어요.
        </p>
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
