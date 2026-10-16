"use client";

import { useEffect, useState } from "react";

/** { 'YYYY-MM-DD': '설날' }. 앱을 연 동안 한 번만 받는다. */
let cached: Promise<Record<string, string>> | null = null;

function loadHolidays(): Promise<Record<string, string>> {
  cached ??= fetch("/api/holidays")
    .then((res) => (res.ok ? (res.json() as Promise<Record<string, string>>) : {}))
    .catch(() => ({}));
  return cached;
}

export function useHolidays() {
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  useEffect(() => {
    void loadHolidays().then(setHolidays);
  }, []);
  return holidays;
}
