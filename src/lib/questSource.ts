const STORAGE_PREFIX = 'quest_source:';
const REPORTED_PREFIX = 'quest_source_reported:';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref'] as const;

export interface QuestSource {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  ref?: string;
  invitecode?: string;
  referrer?: string;
  landed_at?: string;
  quest_code?: string;
}

function sourceStorageKey(questCode: string) {
  return `${STORAGE_PREFIX}${questCode}`;
}

function reportedStorageKey(rootGroupId: string | number) {
  return `${REPORTED_PREFIX}${String(rootGroupId)}`;
}

export function captureQuestSource(questCode: string) {
  if (typeof window === 'undefined') return;
  const key = sourceStorageKey(questCode);
  if (localStorage.getItem(key)) return;

  const params = new URLSearchParams(window.location.search);
  const hasAnyUtm = UTM_KEYS.some((k) => params.get(k));
  const invitecode = params.get('invitecode');

  if (!hasAnyUtm && !invitecode && !document.referrer) return;

  const source: QuestSource = {
    quest_code: questCode,
    landed_at: new Date().toISOString(),
  };

  for (const utmKey of UTM_KEYS) {
    const val = params.get(utmKey);
    if (val) source[utmKey] = val;
  }

  if (invitecode) source.invitecode = invitecode;
  if (document.referrer) source.referrer = document.referrer;

  localStorage.setItem(key, JSON.stringify(source));
}

export function getQuestSource(questCode: string): QuestSource | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(sourceStorageKey(questCode));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isQuestSourceReported(rootGroupId: string | number): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(reportedStorageKey(rootGroupId)) === '1';
}

export function markQuestSourceReported(rootGroupId: string | number) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(reportedStorageKey(rootGroupId), '1');
}
