/**
 * GameCenter Bridge — companion to gamecenter-config.js
 *
 * Handles additional responsibilities:
 *   - Listens for messages from the parent platform (PLATFORM_INIT, PAUSE, RESUME)
 *   - Provides visibility change tracking
 *   - Manages localStorage-based metrics fallback (gc.metrics.{gameId})
 *
 * Version: 23
 */
(function () {
    'use strict';

    if (!window.GameCenterAPI) {
        // gamecenter-config.js must be loaded first
        console.warn('[GameCenterBridge] GameCenterAPI not found. Make sure gamecenter-config.js is loaded first.');
        return;
    }

    var gameId = window.GameCenterAPI.getGameId();
    var metricsKey = 'gc.metrics.' + gameId;
    var _bestScore = 0;
    var _totalPoints = 0;
    var _sessions = [];

    // Load existing metrics from localStorage
    try {
        var stored = localStorage.getItem(metricsKey);
        if (stored) {
            var parsed = JSON.parse(stored);
            _bestScore = Number(parsed.bestPoints || parsed.bestScore || 0);
            _totalPoints = Number(parsed.currentPoints || 0);
            _sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
        }
    } catch (e) { /* ignore */ }

    function saveMetrics() {
        try {
            localStorage.setItem(metricsKey, JSON.stringify({
                bestPoints: _bestScore,
                currentPoints: _totalPoints,
                sessions: _sessions.slice(-50) // keep last 50 sessions
            }));
        } catch (e) { /* quota exceeded etc */ }
    }

    // Intercept GameCenterAPI calls to also persist locally
    var origRecordScore = window.GameCenterAPI.recordScore;
    window.GameCenterAPI.recordScore = function (score, meta) {
        var s = Number(score) || 0;
        if (s > _bestScore) _bestScore = s;
        saveMetrics();
        return origRecordScore.call(this, score, meta);
    };

    var origRecordPoints = window.GameCenterAPI.recordPoints;
    window.GameCenterAPI.recordPoints = function (points, meta) {
        var p = Number(points) || 0;
        _totalPoints = p; // latest value
        if (p > _bestScore) _bestScore = p;
        saveMetrics();
        return origRecordPoints.call(this, points, meta);
    };

    var _currentSessionStart = null;

    var origStartSession = window.GameCenterAPI.startSession;
    window.GameCenterAPI.startSession = function (meta) {
        _currentSessionStart = Date.now();
        return origStartSession.call(this, meta);
    };

    var origEndSession = window.GameCenterAPI.endSession;
    window.GameCenterAPI.endSession = function (meta) {
        var now = Date.now();
        if (_currentSessionStart) {
            _sessions.push({
                startAt: _currentSessionStart,
                endAt: now,
                durationMs: now - _currentSessionStart,
                score: Number((meta && meta.score) || 0)
            });
            _currentSessionStart = null;
            saveMetrics();
        }
        return origEndSession.call(this, meta);
    };

    // Listen for messages from the parent platform
    window.addEventListener('message', function (event) {
        try {
            var data = event.data;
            if (!data || !data.__questPlatformBridge) return;

            switch (data.type) {
                case 'PLATFORM_INIT':
                    // Platform sends userId, token, locale, gameId etc.
                    if (data.payload && data.payload.gameId) {
                        window.GameCenterAPI.setGameId(data.payload.gameId);
                    }
                    break;
                case 'PAUSE':
                    // Platform requests game to pause (e.g. share sheet opened)
                    if (typeof window.onGameCenterPause === 'function') {
                        window.onGameCenterPause();
                    }
                    break;
                case 'RESUME':
                    if (typeof window.onGameCenterResume === 'function') {
                        window.onGameCenterResume();
                    }
                    break;
            }
        } catch (e) { /* ignore */ }
    });

    // Visibility change tracking — auto-pause/resume
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            if (_currentSessionStart) {
                // Pause: save partial session
                var now = Date.now();
                _sessions.push({
                    startAt: _currentSessionStart,
                    endAt: now,
                    durationMs: now - _currentSessionStart
                });
                _currentSessionStart = null;
                saveMetrics();
            }
        } else {
            // Resume: start new session segment
            _currentSessionStart = Date.now();
        }
    });
})();
