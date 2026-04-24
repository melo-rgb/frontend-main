const SUPPORTED_LANGS = new Set(['en', 'zh-TW', 'vi', 'ja', 'id', 'fr', 'de']);

export function normalizeApiLang(input?: string | null): string {
    const raw = String(input || '').trim();
    if (!raw) return 'en';
    if (SUPPORTED_LANGS.has(raw)) return raw;

    const base = raw.split('-')[0];
    if (base === 'zh') return 'zh-TW';
    if (SUPPORTED_LANGS.has(base)) return base;

    return 'en';
}
