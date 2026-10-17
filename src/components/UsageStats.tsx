"use client";

import { useEffect, useState } from "react";

interface Stats {
  members: number;
  activeGroups: number;
}

/** 지금 몇 명이 쓰고, 몇 개 모임에 일정이 잡혀 있는지. 받아오지 못하면 아무것도 그리지 않는다. */
export default function UsageStats() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/stats")
      .then((res) => (res.ok ? (res.json() as Promise<Stats & { ok: boolean }>) : null))
      .then((data) => {
        if (alive && data?.ok) setStats(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!stats) return null;
  return (
    <p className="rise mt-8 px-2 text-center text-sm text-balance text-muted">
      <b>{stats.members}명</b>이 쓰고 있고, 오늘 이후 일정이 잡힌 모임은{" "}
      <b>{stats.activeGroups}개</b>예요
    </p>
  );
}
