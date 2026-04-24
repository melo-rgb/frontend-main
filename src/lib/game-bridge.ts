/**
 * Game Bridge — platform-side postMessage listener
 *
 * Used inside GamePlayer.tsx to receive messages from game iframes
 * (both static games via gamecenter-config.js and external games via game-sdk.js).
 *
 * All game→platform messages share the shape:
 *   { __questGameBridge: true, type: string, gameId: string, payload: object, ts: number }
 */

// ── Message types ────────────────────────────────────────────────────────

export type GameBridgeMessageType =
    | 'GC_READY'
    | 'GC_SCORE'
    | 'GC_POINTS'
    | 'GC_SESSION_START'
    | 'GC_SESSION_END';

export interface GameBridgeMessage {
    __questGameBridge: true;
    type: GameBridgeMessageType;
    gameId: string;
    payload: {
        score?: number;
        points?: number;
        result?: 'success' | 'fail' | null;
        durationMs?: number;
        source?: string;
        meta?: Record<string, unknown>;
        session?: unknown;
    };
    ts: number;
}

export interface PlatformInitPayload {
    userId?: string;
    token?: string;
    gameId: string;
    locale?: string;
}

// ── Metric storage (mirrors gamecenter-bridge.js localStorage format) ────

interface SessionRecord {
    startAt: number;
    endAt: number;
    durationMs: number;
    score?: number;
}

interface GameMetrics {
    bestPoints: number;
    currentPoints: number;
    sessions: SessionRecord[];
}

const METRICS_PREFIX = 'gc.metrics.';

function loadMetrics(gameId: string): GameMetrics {
    try {
        const raw = localStorage.getItem(METRICS_PREFIX + gameId);
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                bestPoints: Number(parsed.bestPoints || 0),
                currentPoints: Number(parsed.currentPoints || 0),
                sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
            };
        }
    } catch { /* ignore */ }
    return { bestPoints: 0, currentPoints: 0, sessions: [] };
}

function saveMetrics(gameId: string, metrics: GameMetrics): void {
    try {
        localStorage.setItem(
            METRICS_PREFIX + gameId,
            JSON.stringify({
                bestPoints: metrics.bestPoints,
                currentPoints: metrics.currentPoints,
                sessions: metrics.sessions.slice(-50),
            }),
        );
    } catch { /* ignore */ }
}

// ── Event handler type ───────────────────────────────────────────────────

export type GameBridgeHandler = (msg: GameBridgeMessage) => void;

// ── Core listener ────────────────────────────────────────────────────────

/**
 * Start listening for game bridge messages.
 * Returns a cleanup function to remove the listener.
 *
 * @param gameId - expected game ID (messages from other games are ignored)
 * @param onMessage - optional callback for each valid message
 */
export function listenGameBridge(
    gameId: string,
    onMessage?: GameBridgeHandler,
): () => void {
    const handler = (event: MessageEvent) => {
        try {
            const data = event.data;
            if (!data || data.__questGameBridge !== true) return;
            if (data.gameId !== gameId && data.gameId !== 'unknown') return;

            const msg = data as GameBridgeMessage;

            // Update local metrics based on message type
            const metrics = loadMetrics(gameId);

            switch (msg.type) {
                case 'GC_SCORE': {
                    const score = Number(msg.payload.score || 0);
                    if (score > metrics.bestPoints) {
                        metrics.bestPoints = score;
                    }
                    saveMetrics(gameId, metrics);
                    break;
                }
                case 'GC_POINTS': {
                    const points = Number(msg.payload.points || 0);
                    metrics.currentPoints = points;
                    if (points > metrics.bestPoints) {
                        metrics.bestPoints = points;
                    }
                    saveMetrics(gameId, metrics);
                    break;
                }
                case 'GC_SESSION_END': {
                    const session: SessionRecord = {
                        startAt: msg.ts - (msg.payload.durationMs || 0),
                        endAt: msg.ts,
                        durationMs: msg.payload.durationMs || 0,
                        score: msg.payload.score,
                    };
                    metrics.sessions.push(session);
                    saveMetrics(gameId, metrics);
                    break;
                }
                // GC_READY, GC_SESSION_START — no metrics to update
            }

            onMessage?.(msg);
        } catch { /* ignore malformed messages */ }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
}

// ── Send message to game iframe ──────────────────────────────────────────

/**
 * Send a platform→game message to the game iframe.
 */
export function sendToGame(
    iframe: HTMLIFrameElement | null,
    type: 'PLATFORM_INIT' | 'PAUSE' | 'RESUME',
    payload?: PlatformInitPayload | Record<string, unknown>,
): void {
    try {
        iframe?.contentWindow?.postMessage(
            {
                __questPlatformBridge: true,
                type,
                payload: payload || {},
            },
            '*',
        );
    } catch { /* cross-origin safety */ }
}
