import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fmtDuration(ms: number) {
  const m = Math.floor(ms / 60000);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
}

export function getGamePlayMs(gameId: string) {
  try {
    const key = `gc.metrics.${gameId}`;
    const stored = localStorage.getItem(key);
    if (!stored) return 0;

    const obj = JSON.parse(stored);
    const sessions = Array.isArray(obj.sessions) ? obj.sessions : [];

    let sum = 0;
    for (const s of sessions) {
      sum += Number(s?.durationMs || 0);
    }
    return sum;
  } catch {
    return 0;
  }
}
