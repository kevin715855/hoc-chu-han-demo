import { useCallback, useEffect, useState } from 'react';

// Chuỗi ngày ôn tập. Một ngày được tính khi người học chấm ít nhất một thẻ.
// Cách tính theo useHabitTracker của DavidAssistant: đếm các ngày liên tiếp kết thúc hôm nay;
// nếu hôm nay chưa ôn thì đếm đến hôm qua (chuỗi chỉ đứt khi hết ngày mà chưa ôn).
// Khác bản gốc: khóa ngày theo giờ địa phương, không dùng toISOString (lệch múi giờ).

const KEY = 'hch.activity.v1';

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + delta, 12));
}

function load(): Set<string> {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function save(days: Set<string>) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...days].sort()));
  } catch {
    /* không lưu được (chế độ riêng tư): chuỗi chỉ sống trong phiên này */
  }
}

export function currentStreak(days: Set<string>, today: string): { count: number; doneToday: boolean } {
  const doneToday = days.has(today);
  let cursor = doneToday ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return { count, doneToday };
}

export function longestStreak(days: Set<string>): number {
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev = '';
  for (const k of sorted) {
    run = prev && shiftDay(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export type WeekCell = { key: string; label: string; done: boolean; today: boolean };

export function lastSevenDays(days: Set<string>, today: string): WeekCell[] {
  return Array.from({ length: 7 }, (_, i) => {
    const key = shiftDay(today, i - 6);
    const [y, m, d] = key.split('-').map(Number);
    return { key, label: WEEKDAY[new Date(y, m - 1, d, 12).getDay()], done: days.has(key), today: key === today };
  });
}

export type StreakApi = {
  count: number;
  best: number;
  doneToday: boolean;
  week: WeekCell[];
  markToday: () => void;
  seedDemo: () => void;
  clear: () => void;
};

export function useStreak(): StreakApi {
  const [days, setDays] = useState<Set<string>>(load);
  const [today, setToday] = useState(dayKey);

  // Qua nửa đêm hoặc quay lại tab: tính lại "hôm nay".
  useEffect(() => {
    const refresh = () => {
      setToday(dayKey());
      setDays(load());
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const update = useCallback((fn: (prev: Set<string>) => Set<string>) => {
    setDays((prev) => {
      const next = fn(prev);
      save(next);
      return next;
    });
  }, []);

  const markToday = useCallback(() => {
    const key = dayKey();
    setToday(key);
    update((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));
  }, [update]);

  // Dữ liệu mẫu để xem chuỗi hoạt động: 4 ngày liền trước hôm nay.
  const seedDemo = useCallback(() => {
    const key = dayKey();
    setToday(key);
    update((prev) => {
      const next = new Set(prev);
      [1, 2, 3, 4].forEach((i) => next.add(shiftDay(key, -i)));
      return next;
    });
  }, [update]);

  const clear = useCallback(() => update(() => new Set()), [update]);

  const { count, doneToday } = currentStreak(days, today);
  return {
    count,
    best: longestStreak(days),
    doneToday,
    week: lastSevenDays(days, today),
    markToday,
    seedDemo,
    clear,
  };
}
