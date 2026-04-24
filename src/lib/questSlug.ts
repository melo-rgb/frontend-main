export function slugifyQuestName(name: string): string {
    return String(name || '').trim().replace(/\s+/g, '-');
}

export function buildQuestSlug(name: string | undefined | null, id: string | number): string {
    const safeId = String(id);
    const safeName = name ? slugifyQuestName(name) : '';
    return safeName ? `${safeName}-${safeId}` : safeId;
}

export function parseQuestIdFromSlug(slug: string | undefined | null): string {
    const safe = String(slug || '').trim();
    if (!safe) return '';
    const parts = safe.split('-');
    return parts[parts.length - 1] || safe;
}
