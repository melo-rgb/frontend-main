export const FORCED_VI_QUEST_CODE = 'Q7mK2';

export function shouldForceVietnameseByCode(code?: string | null) {
    return String(code || '').trim() === FORCED_VI_QUEST_CODE;
}
