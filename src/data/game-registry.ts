export type GameType = 'static' | 'external';

export interface GameMeta {
    id: string;
    type: GameType;
    name: string;
    tag: string;
    subtitle?: string;
    bgImage?: string;
    /** type='static' — relative path served from public/ */
    staticPath?: string;
    /** type='external' — full URL to independently deployed game */
    externalUrl?: string;
}

// ---------------------------------------------------------------------------
// Game Registry — single source of truth for all games available on platform
// ---------------------------------------------------------------------------

export const gameRegistry: GameMeta[] = [
    // ── Static games (shipped in public/game-center/open-source-games/) ─────
    {
        id: 'darkninja',
        type: 'static',
        name: 'Dark Ninja',
        tag: 'action',
        staticPath: '/game-center/open-source-games/darkninja/index.html',
    },
    {
        id: 'freedomroad',
        type: 'static',
        name: 'Freedom Road',
        tag: 'arcade',
        staticPath: '/game-center/open-source-games/freedomroad/index.html',
    },
    {
        id: 'isagame',
        type: 'static',
        name: 'Isa Game',
        tag: 'puzzle',
        staticPath: '/game-center/open-source-games/isagame/index.html',
    },
    {
        id: 'jellydoods',
        type: 'static',
        name: 'Jelly Doods',
        tag: 'puzzle',
        subtitle: 'A colorful puzzle adventure',
        bgImage: '/banners/game/jelly-doods.png',
        staticPath: '/game-center/open-source-games/jellydoods/index.html',
    },
    {
        id: 'nugget_seeker',
        type: 'static',
        name: 'Nugget Seeker',
        tag: 'adventure',
        staticPath: '/game-center/open-source-games/nugget_seeker/index.html',
    },
    {
        id: 'pebbleboy',
        type: 'static',
        name: 'Pebble Boy',
        tag: 'puzzle',
        staticPath: '/game-center/open-source-games/pebbleboy/index.html',
    },
    {
        id: 'pieattack',
        type: 'static',
        name: 'Pie Attack',
        tag: 'action',
        staticPath: '/game-center/open-source-games/pieattack/index.html',
    },
    {
        id: 'ropeninja',
        type: 'static',
        name: 'Rope Ninja',
        tag: 'action',
        staticPath: '/game-center/open-source-games/ropeninja/index.html',
    },
    {
        id: 'skylands',
        type: 'static',
        name: 'Skylands',
        tag: 'arcade',
        staticPath: '/game-center/open-source-games/skylands/index.html',
    },
    {
        id: 'stickygoo',
        type: 'static',
        name: 'Sticky Goo',
        tag: 'arcade',
        staticPath: '/game-center/open-source-games/stickygoo/index.html',
    },
    {
        id: 'xtypesky',
        type: 'static',
        name: 'X-Type Sky',
        tag: 'action',
        staticPath: '/game-center/open-source-games/xtypesky/index.html',
    },
    {
        id: 'zapaliens',
        type: 'static',
        name: 'Zap Aliens',
        tag: 'action',
        staticPath: '/game-center/open-source-games/zapaliens/index.html',
    },

    // ── External independently-deployed games ───────────────────────────────
    // Uncomment / update URLs once deployed:
    // {
    //   id: 'crossy-road',
    //   type: 'external',
    //   name: 'Crossy Road',
    //   tag: 'arcade',
    //   externalUrl: 'https://crossy-road.yourdomain.com',
    // },
    // {
    //   id: 'kiomet',
    //   type: 'external',
    //   name: 'Kiomet',
    //   tag: 'strategy',
    //   externalUrl: 'https://kiomet.yourdomain.com',
    // },
    // {
    //   id: 'mk48',
    //   type: 'external',
    //   name: 'mk48.io',
    //   tag: 'multiplayer',
    //   externalUrl: 'https://mk48.yourdomain.com',
    // },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Look up a game by its id */
export function getGameMeta(gameId: string): GameMeta | undefined {
    return gameRegistry.find((g) => g.id === gameId);
}

/** Resolve the iframe src for a game (returns undefined for unknown games) */
export function resolveGameSrc(gameId: string): string | undefined {
    const meta = getGameMeta(gameId);
    if (!meta) return undefined;
    if (meta.type === 'external') return meta.externalUrl;
    return meta.staticPath;
}

/** Convert game id to display name (used as fallback) */
export function titleize(id: string): string {
    return id.replace(/[_-]/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}
