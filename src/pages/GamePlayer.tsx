import { Helmet } from 'react-helmet-async';
import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { Clock3, Coins, Share2, X, Link2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { fmtDuration } from '@/lib/utils';
import { getGameMeta, resolveGameSrc, titleize } from '@/data/game-registry';
import { listenGameBridge, sendToGame } from '@/lib/game-bridge';

type Metric = {
  currentPoints?: number;
  bestPoints?: number;
  sessions?: Array<{ startAt?: number; endAt?: number; durationMs?: number }>;
};

function getTodayPlayMsFromStorage() {
  const today = new Date().toISOString().slice(0, 10);
  let sum = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i) || '';
    if (!key.startsWith('gc.metrics.')) continue;
    try {
      const obj: Metric = JSON.parse(localStorage.getItem(key) || '{}');
      const sessions = Array.isArray(obj.sessions) ? obj.sessions : [];
      for (const s of sessions) {
        const t = s?.endAt || s?.startAt;
        if (!t) continue;
        if (new Date(t).toISOString().slice(0, 10) === today) sum += Number(s?.durationMs || 0);
      }
    } catch {
      // ignore
    }
  }
  return sum;
}

function getTotalPointsFromStorage() {
  let sum = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i) || '';
    if (!key.startsWith('gc.metrics.')) continue;
    try {
      const obj: Metric = JSON.parse(localStorage.getItem(key) || '{}');
      const p = Number(obj.bestPoints ?? obj.currentPoints ?? 0);
      if (Number.isFinite(p)) sum += p;
    } catch {
      // ignore
    }
  }
  return sum;
}

export function GamePlayer() {
  const { gameId } = useParams({ from: '/games/$gameId' });
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Resolve game metadata and iframe src from registry
  const gameMeta = useMemo(() => getGameMeta(gameId), [gameId]);
  const iframeSrc = useMemo(() => resolveGameSrc(gameId), [gameId]);
  const displayName = gameMeta?.name || titleize(gameId);

  const stats = useMemo(
    () => ({ totalPoints: getTotalPointsFromStorage(), todayPlayMs: getTodayPlayMsFromStorage() }),
    [gameId],
  );

  // Listen for game bridge messages
  useEffect(() => {
    const cleanup = listenGameBridge(gameId, (msg) => {
      // When game is ready, send platform init
      if (msg.type === 'GC_READY') {
        sendToGame(iframeRef.current, 'PLATFORM_INIT', {
          gameId,
          locale: navigator.language,
        });
      }
    });
    return cleanup;
  }, [gameId]);

  // Pause/resume game when share drawer opens/closes
  useEffect(() => {
    if (shareOpen) {
      sendToGame(iframeRef.current, 'PAUSE');
    } else {
      sendToGame(iframeRef.current, 'RESUME');
    }
  }, [shareOpen]);

  const shareText = t('Game Share Copy', { gameId });
  const shareUrl = `${window.location.origin}/games/${gameId}`;

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      const el = document.getElementById('copy-feedback');
      if (el) {
        el.textContent = t('Share Link Copied!');
        el.className = "absolute -bottom-6 flex justify-center w-full text-xs text-green-500 font-medium opacity-100 transition-all";
        setTimeout(() => { el.className = "absolute -bottom-6 flex justify-center w-full text-xs text-green-500 font-medium opacity-0 pointer-events-none transition-all"; }, 2000);
      }
    } catch {
      // ignore
    }
  }, [shareText, shareUrl, t]);

  const shareToTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const shareToFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`, '_blank', 'width=600,height=400');
  };

  // Prevent Safari rubber-banding and address bar moving
  useEffect(() => {
    document.body.classList.add('overflow-hidden', 'overscroll-none');

    const handleTouchMove = (e: TouchEvent) => {
      // Allow touch scrolling if the share drawer is open 
      // (Radix handles its own locks, but we don't want to break its internal scroll if any)
      if (!shareOpen) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      document.body.classList.remove('overflow-hidden', 'overscroll-none');
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [shareOpen]);

  return (
    <div className="fixed inset-0 w-full h-[100dvh] bg-black text-white overflow-hidden overscroll-none touch-none">
      <Helmet>
        <title>{displayName} - Game Center</title>
      </Helmet>

      {/* Floating Controls Overlay */}
      <div className="fixed top-0 left-0 right-0 z-50 pt-[max(env(safe-area-inset-top),16px)] px-4 pb-4 flex items-center justify-between pointer-events-none">

        {/* Left Side: Avatar */}
        <div className="relative pointer-events-auto">
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex w-8 h-8 items-center justify-center rounded-full border border-white/20 bg-black/30 backdrop-blur-md transition-colors hover:bg-black/60 shadow-md"
          >
            <div className="w-6 h-6 rounded-full bg-blue-500 text-[10px] font-black flex items-center justify-center text-white leading-none">TK</div>
          </button>

          {open && (
            <div className="absolute left-0 mt-2 w-56 rounded-2xl border border-white/20 bg-black/80 backdrop-blur-xl p-3 shadow-2xl">
              <div className="text-[11px] text-white/60 mb-2">{t('user_center', 'User Center')}</div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="inline-flex items-center gap-1 text-white/80"><Coins size={14} /> {t('total_points', 'Total Points')}</span>
                <b>{stats.totalPoints}</b>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1 text-white/80"><Clock3 size={14} /> {t('today_play_time', "Today's Time")}</span>
                <b>{fmtDuration(stats.todayPlayMs)}</b>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Capsule Controls */}
        <div className="flex items-center rounded-full border border-white/20 bg-black/30 backdrop-blur-md pointer-events-auto shadow-md">
          <button onClick={() => setShareOpen(true)} className="w-11 h-8 flex items-center justify-center hover:bg-white/10 active:bg-white/20 transition-colors rounded-l-full">
            <Share2 size={15} className="text-white/90" />
          </button>
          <div className="w-[1px] h-3.5 bg-white/20" />
          <button onClick={() => navigate({ to: '/games' })} className="w-11 h-8 flex items-center justify-center hover:bg-white/10 active:bg-white/20 transition-colors rounded-r-full">
            <X size={16} className="text-white/90" />
          </button>
        </div>
      </div>

      {iframeSrc ? (
        <iframe
          ref={iframeRef}
          title={displayName}
          src={iframeSrc}
          className="block w-full h-[100dvh] border-0 bg-black"
          allow="autoplay; fullscreen"
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full text-white/60 text-lg">
          {t('Game not found', 'Game not found')}
        </div>
      )}

      {/* Share Drawer */}
      <Sheet open={shareOpen} onOpenChange={setShareOpen}>
        <SheetContent side="bottom" className="rounded-t-[20px] pb-8 pt-4">
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted mb-6" />

          <div className="max-w-md mx-auto relative px-2">
            <SheetHeader className="mb-6 p-0">
              <SheetTitle className="text-center font-semibold text-lg">{t('Share Game')}</SheetTitle>
            </SheetHeader>

            <div className="bg-muted/50 border rounded-xl p-4 mb-8">
              <p className="text-sm leading-relaxed font-medium text-center text-muted-foreground">"{shareText}"</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <button
                onClick={shareToTwitter}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center border border-transparent group-hover:bg-muted/80 transition-all">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="w-6 h-6 fill-foreground"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.005 4.15H5.059z"></path></svg>
                </div>
                <span className="text-[11px] font-medium text-muted-foreground">{t('Share to X')}</span>
              </button>

              <button
                onClick={shareToFacebook}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center border border-transparent group-hover:bg-muted/80 transition-all">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="w-6 h-6 fill-foreground"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path></svg>
                </div>
                <span className="text-[11px] font-medium text-muted-foreground">{t('Share to Facebook')}</span>
              </button>
            </div>

            <Button size="lg" className="w-full gap-2 relative h-12 text-base rounded-xl" onClick={copyLink}>
              <Link2 className="w-5 h-5" />
              {t('Copy Link')}
              <span id="copy-feedback" className="absolute -bottom-6 flex justify-center w-full text-xs text-green-500 font-medium opacity-0 pointer-events-none whitespace-nowrap"></span>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
