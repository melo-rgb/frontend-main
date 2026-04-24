/**
 * Quest Platform — Game SDK (for externally deployed games)
 *
 * Usage:
 *   <script src="https://your-platform.com/sdk/game-sdk.js"></script>
 *   <script>
 *     QuestSDK.onInit(function(config) {
 *       // config = { userId, token, gameId, locale }
 *     });
 *     // During gameplay:
 *     QuestSDK.reportScore(100);
 *     QuestSDK.reportPoints(50);
 *     // When game session ends:
 *     QuestSDK.endSession({ score: 100, result: 'success' });
 *   </script>
 *
 * This SDK communicates with the parent Quest platform via postMessage.
 * If the game is NOT loaded inside the platform iframe, all calls are no-ops.
 *
 * ~2KB minified
 */
(function (root) {
    'use strict';

    var _initCallbacks = [];
    var _config = null;
    var _sessionStart = null;
    var _isInIframe = (root !== root.parent);

    function post(type, payload) {
        try {
            if (_isInIframe && root.parent) {
                root.parent.postMessage({
                    __questGameBridge: true,
                    type: type,
                    gameId: (_config && _config.gameId) || 'unknown',
                    payload: payload || {},
                    ts: Date.now()
                }, '*');
            }
        } catch (e) { /* cross-origin safety */ }
    }

    // Listen for PLATFORM_INIT from parent
    root.addEventListener('message', function (event) {
        try {
            var data = event.data;
            if (!data || !data.__questPlatformBridge) return;

            if (data.type === 'PLATFORM_INIT') {
                _config = data.payload || {};
                for (var i = 0; i < _initCallbacks.length; i++) {
                    try { _initCallbacks[i](_config); } catch (e) { /* ignore */ }
                }
                _initCallbacks = [];
            }
        } catch (e) { /* ignore */ }
    });

    root.QuestSDK = {
        /**
         * Register a callback for when the platform sends init config.
         * If already initialized, fires immediately.
         */
        onInit: function (cb) {
            if (typeof cb !== 'function') return;
            if (_config) {
                try { cb(_config); } catch (e) { /* ignore */ }
            } else {
                _initCallbacks.push(cb);
            }
        },

        /** Report a score */
        reportScore: function (score, meta) {
            post('GC_SCORE', { score: Number(score) || 0, source: (meta && meta.source) || '', meta: meta });
        },

        /** Report points / currency */
        reportPoints: function (points, meta) {
            post('GC_POINTS', { points: Number(points) || 0, source: (meta && meta.source) || '', meta: meta });
        },

        /** Start a game session */
        startSession: function (meta) {
            _sessionStart = Date.now();
            post('GC_SESSION_START', { source: (meta && meta.source) || '', meta: meta });
        },

        /** End a game session */
        endSession: function (meta) {
            var duration = _sessionStart ? (Date.now() - _sessionStart) : 0;
            _sessionStart = null;
            post('GC_SESSION_END', {
                result: (meta && meta.result) || null,
                score: Number((meta && meta.score) || 0),
                durationMs: duration,
                source: (meta && meta.source) || '',
                meta: meta
            });
        },

        /** Check if running inside the platform iframe */
        isInPlatform: function () { return _isInIframe; },

        /** Get current config (null if not yet initialized) */
        getConfig: function () { return _config; }
    };

    // Signal readiness to parent
    post('GC_READY', {});

})(window);
