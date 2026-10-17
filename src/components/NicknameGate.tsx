"use client";

import { useState } from "react";
import { isValidPin } from "@/lib/pin";
import { Button } from "./IconButton";
import UsageStats from "./UsageStats";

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
          : "등록하지 못했어요. 잠시 후 다시 시도해주세요."
      );
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl content-between gap-10 p-4 sm:p-8 lg:grid-cols-2 lg:content-center lg:items-end">
      <div className="rise pt-10 lg:pt-0">
        <p className="text-lg font-bold">CyberPlay</p>
        <h1 className="mt-6 text-[clamp(3rem,9vw,7rem)] leading-[0.95] font-bold tracking-[-0.04em]">
          <span className="reveal">
            <span>자주</span>
          </span>
          <span className="reveal">
            <span style={{ animationDelay: "90ms" }}>
              길게보자
            </span>
          </span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-muted">
          {subtitle ?? "게임할 수 있는 날만 올리면 친구들과 겹치는 날이 바로 보여요."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="panel rise flex flex-col gap-3 p-6 sm:p-8"
        style={{ animationDelay: "120ms" }}
      >
        <label className="font-semibold" htmlFor="nick">
          닉네임
        </label>
        <input
          id="nick"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: 진원"
          maxLength={12}
          autoFocus
          autoComplete="nickname"
          className="field"
        />
        <label className="mt-2 font-semibold" htmlFor="pin">
          비밀번호 4자리
        </label>
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          pattern="\d*"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          placeholder="••••"
          maxLength={4}
          className="field text-2xl tracking-[0.6em]"
        />
        <p className="text-sm text-muted">
          처음 쓰는 닉네임이면 이 비밀번호로 만들어지고, 이미 있는 닉네임은 비밀번호가 맞아야 들어가요.
        </p>
        {error && (
          <p className="text-danger" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" disabled={busy} className="mt-2 h-13 text-base">
          {busy ? "확인 중" : "시작하기"}
        </Button>
      </form>
      <div className="lg:col-span-2">
        <UsageStats />
      </div>
    </main>
  );
}
