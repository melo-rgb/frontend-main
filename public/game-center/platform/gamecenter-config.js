/**
 * GameCenter Config — injected into each game's iframe.
 *
 * Provides `window.GameCenterAPI` with four methods:
 *   - recordScore(score, meta)
 *   - recordPoints(points, meta)
 *   - startSession(meta)
 *   - endSession(meta)
 *
 * Each call sends a postMessage to the parent (platform) window.
 * The platform-side listener (game-bridge.ts) picks these up.
 *
 * Version: 23
 */
(function () {
    'use strict';

    // Detect game ID from the URL path
    // Expected pattern: /game-center/open-source-games/{gameId}/index.html
    function detectGameId() {
        try {
            var parts = window.location.pathname.split('/');
            // Find the segment after "open-source-games"
            for (var i = 0; i < parts.length; i++) {
                if (parts[i] === 'open-source-games' && parts[i + 1]) {
                    return parts[i + 1];
                }
            }
        } catch (e) { /* ignore */ }
        return 'unknown';
    }

    var _gameId = detectGameId();
    var _sessionStart = null;
    var _sessionActive = false;

    function post(type, payload) {
        try {
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({
                    __questGameBridge: true,
                    type: type,
                    gameId: _gameId,
                    payload: payload || {},
                    ts: Date.now()
                }, '*');
            }
        } catch (e) { /* cross-origin safety */ }
    }

    window.GameCenterAPI = {
        /**
         * Record a score value for this game.
         * @param {number} score
         * @param {object} [meta] - optional metadata, e.g. {source: 'skylands.runtime'}
         */
        recordScore: function (score, meta) {
            post('GC_SCORE', { score: Number(score) || 0, source: (meta && meta.source) || '', meta: meta });
        },

        /**
         * Record points (currency / XP) for this game.
         * @param {number} points
         * @param {object} [meta] - optional metadata
         */
        recordPoints: function (points, meta) {
            post('GC_POINTS', { points: Number(points) || 0, source: (meta && meta.source) || '', meta: meta });
        },

        /**
         * Signal that a game session has started.
         * @param {object} [meta] - optional metadata
         */
        startSession: function (meta) {
            _sessionStart = Date.now();
            _sessionActive = true;
            post('GC_SESSION_START', { source: (meta && meta.source) || '', session: (meta && meta.session) || null, meta: meta });
        },

        /**
         * Signal that a game session has ended.
         * @param {object} [meta] - { result: 'success'|'fail'|null, score: number, meta: {...} }
         */
        endSession: function (meta) {
            var duration = _sessionActive && _sessionStart ? (Date.now() - _sessionStart) : 0;
            _sessionActive = false;
            _sessionStart = null;
            post('GC_SESSION_END', {
                result: (meta && meta.result) || null,
                score: Number((meta && meta.score) || 0),
                durationMs: duration,
                source: (meta && meta.source) || '',
                meta: meta
            });
        },

        /** Returns the detected game ID */
        getGameId: function () { return _gameId; },

        /** Allow manual override of game ID */
        setGameId: function (id) { _gameId = id; }
    };

    // Auto-start a session when the page loads (games that don't explicitly call startSession)
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        window.GameCenterAPI.startSession({ source: _gameId + '.auto' });
    } else {
        document.addEventListener('DOMContentLoaded', function () {
            window.GameCenterAPI.startSession({ source: _gameId + '.auto' });
        });
    }

    // Auto-end session when page unloads
    window.addEventListener('beforeunload', function () {
        if (_sessionActive) {
            window.GameCenterAPI.endSession({ result: null, source: _gameId + '.auto_unload' });
        }
    });

    // Notify parent that the game bridge is ready
    post('GC_READY', { gameId: _gameId });
})();
