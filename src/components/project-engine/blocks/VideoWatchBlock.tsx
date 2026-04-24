import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Check, Film } from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from '@/components/ui/sheet';

interface VideoWatchBlockProps {
    videoUrl: string; // YouTube URL or CDN URL
    title?: string;
    reward?: string;
    /** Minimum percent watched to count as complete (0-100). Default 90 */
    requiredWatchPercent?: number;
}

function extractYouTubeId(url: string): string | null {
    try {
        const u = new URL(url);
        if (u.hostname.includes('youtube.com')) {
            return u.searchParams.get('v');
        }
        if (u.hostname.includes('youtu.be')) {
            return u.pathname.slice(1);
        }
    } catch {
        // not a valid URL
    }
    return null;
}

export function VideoWatchBlock({
    videoUrl,
    title = 'Watch Video',
    reward,
    requiredWatchPercent = 90,
}: VideoWatchBlockProps) {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [progress, setProgress] = useState(0);

    const youtubeId = extractYouTubeId(videoUrl);
    const isYouTube = !!youtubeId;

    return (
        <div className="px-4 mb-3">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                <Card
                    className="p-3 pr-4 flex items-center gap-4 bg-[var(--pj-card-bg)] border-none shadow-md hover:brightness-110 transition-all rounded-[var(--pj-radius-card)] cursor-pointer"
                    onClick={() => !completed && setSheetOpen(true)}
                >
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                        <div className="text-[var(--pj-text)] opacity-80">
                            <Film className="w-5 h-5" />
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 text-center">
                        <h4 className="text-sm font-bold text-[var(--pj-text)] leading-tight mb-0.5 line-clamp-2">
                            {title}
                        </h4>
                        {reward && (
                            <p className="text-xs font-bold text-[var(--pj-accent)] drop-shadow-sm">
                                {reward}
                            </p>
                        )}
                    </div>

                    {/* Status */}
                    <div className="flex flex-col items-end gap-2">
                        {completed ? (
                            <button
                                className="h-8 px-4 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)] cursor-not-allowed"
                                disabled
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <Check className="w-3.5 h-3.5" />
                                    DONE
                                </span>
                            </button>
                        ) : (
                            <button className="h-8 px-4 rounded-full bg-[var(--pj-primary)] text-white text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)]">
                                <span className="inline-flex items-center gap-1.5">
                                    <Play className="w-3 h-3" />
                                    WATCH
                                </span>
                            </button>
                        )}
                    </div>
                </Card>
            </motion.div>

            {/* Video Sheet */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetContent
                    side="bottom"
                    className="h-[92vh] max-w-none w-screen rounded-t-3xl border-none bg-[var(--pj-background)] !bg-opacity-100 p-0 text-white backdrop-blur-0"
                    style={{ backgroundColor: 'var(--pj-background)' }}
                >
                    <div className="pt-4 pb-6 px-6 h-full flex flex-col">
                        <div className="w-12 h-1.5 rounded-full bg-white/20 mx-auto mb-4" />
                        <SheetHeader>
                            <SheetTitle className="font-unbounded text-lg text-white">
                                {title}
                            </SheetTitle>
                            <SheetDescription className="text-sm text-white/70">
                                Watch the full video to complete this task
                            </SheetDescription>
                        </SheetHeader>

                        {/* Video Container - 9:16 vertical */}
                        <div className="mt-4 flex-1 flex flex-col items-center">
                            <div className="w-full max-w-[320px] mx-auto flex-1 flex flex-col">
                                <div className="relative w-full rounded-2xl overflow-hidden bg-black/50 flex-1 min-h-0" style={{ aspectRatio: '9/16', maxHeight: 'calc(100vh - 320px)' }}>
                                    {isYouTube ? (
                                        <YouTubePlayer
                                            videoId={youtubeId!}
                                            requiredPercent={requiredWatchPercent}
                                            onProgress={setProgress}
                                            onComplete={() => setCompleted(true)}
                                        />
                                    ) : (
                                        <NativeVideoPlayer
                                            src={videoUrl}
                                            requiredPercent={requiredWatchPercent}
                                            onProgress={setProgress}
                                            onComplete={() => setCompleted(true)}
                                        />
                                    )}
                                </div>

                                {/* Progress display */}
                                <div className="mt-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">
                                            Watch Progress
                                        </span>
                                        <span className="text-[10px] font-bold text-white/60">
                                            {Math.min(100, Math.round(progress))}%
                                        </span>
                                    </div>
                                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-[var(--pj-primary)] to-[var(--pj-accent)] rounded-full"
                                            style={{ width: `${Math.min(100, progress)}%` }}
                                            transition={{ duration: 0.3 }}
                                        />
                                    </div>
                                </div>

                                {/* Complete button */}
                                <div className="mt-4 pb-2">
                                    <button
                                        disabled={!completed}
                                        onClick={() => setSheetOpen(false)}
                                        className={`w-full h-11 rounded-2xl font-black uppercase tracking-widest text-sm shadow-[0_8px_20px_rgba(0,0,0,0.25)] transition-all ${completed
                                                ? 'bg-emerald-500 text-white hover:brightness-110'
                                                : 'bg-white/10 text-white/30 cursor-not-allowed'
                                            }`}
                                    >
                                        {completed ? '✓ COMPLETED — CLOSE' : 'WATCH TO COMPLETE'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}

// ─── YouTube Player (IFrame API) ────────────────────────────────────
interface YouTubePlayerProps {
    videoId: string;
    requiredPercent: number;
    onProgress: (pct: number) => void;
    onComplete: () => void;
}

function YouTubePlayer({ videoId, requiredPercent, onProgress, onComplete }: YouTubePlayerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<any>(null);
    const watchedRef = useRef(0);
    const completedRef = useRef(false);
    const intervalRef = useRef<number | null>(null);

    const trackProgress = useCallback(() => {
        if (!playerRef.current || completedRef.current) return;
        try {
            const current = playerRef.current.getCurrentTime?.() ?? 0;
            const duration = playerRef.current.getDuration?.() ?? 1;
            if (duration <= 0) return;

            // Track accumulated watch time
            watchedRef.current = Math.max(watchedRef.current, current);
            const pct = (watchedRef.current / duration) * 100;
            onProgress(pct);

            if (pct >= requiredPercent && !completedRef.current) {
                completedRef.current = true;
                onComplete();
            }
        } catch {
            // ignore
        }
    }, [requiredPercent, onProgress, onComplete]);

    useEffect(() => {
        // Load YouTube IFrame API
        if (!(window as any).YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            document.head.appendChild(tag);
        }

        const initPlayer = () => {
            if (!containerRef.current) return;
            playerRef.current = new (window as any).YT.Player(containerRef.current, {
                videoId,
                playerVars: {
                    autoplay: 1,
                    playsinline: 1,
                    rel: 0,
                    modestbranding: 1,
                    controls: 1,
                },
                events: {
                    onStateChange: (event: any) => {
                        if (event.data === 1) {
                            // Playing — start tracking
                            if (!intervalRef.current) {
                                intervalRef.current = window.setInterval(trackProgress, 1000);
                            }
                        }
                    },
                },
            });
        };

        if ((window as any).YT && (window as any).YT.Player) {
            initPlayer();
        } else {
            (window as any).onYouTubeIframeAPIReady = initPlayer;
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            try {
                playerRef.current?.destroy?.();
            } catch {
                // ignore
            }
        };
    }, [videoId, trackProgress]);

    return <div ref={containerRef} className="absolute inset-0 w-full h-full" />;
}

// ─── Native Video Player (CDN) ──────────────────────────────────────
interface NativeVideoPlayerProps {
    src: string;
    requiredPercent: number;
    onProgress: (pct: number) => void;
    onComplete: () => void;
}

function NativeVideoPlayer({ src, requiredPercent, onProgress, onComplete }: NativeVideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const completedRef = useRef(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const handleTimeUpdate = () => {
            if (completedRef.current) return;
            const duration = video.duration || 1;
            const pct = (video.currentTime / duration) * 100;
            onProgress(pct);

            if (pct >= requiredPercent && !completedRef.current) {
                completedRef.current = true;
                onComplete();
            }
        };

        video.addEventListener('timeupdate', handleTimeUpdate);
        return () => video.removeEventListener('timeupdate', handleTimeUpdate);
    }, [requiredPercent, onProgress, onComplete]);

    return (
        <video
            ref={videoRef}
            src={src}
            className="absolute inset-0 w-full h-full object-cover"
            playsInline
            autoPlay
            controlsList="nodownload nofullscreen noremoteplayback"
            disablePictureInPicture
        />
    );
}
