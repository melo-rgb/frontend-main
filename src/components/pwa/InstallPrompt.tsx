import { useCallback, useEffect, useState } from 'react';
import { Sheet, SheetPopup, SheetHeader, SheetTitle, SheetDescription, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

type Platform = 'ios' | 'android' | 'desktop';

function detectPlatform(): Platform {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
    if (/Android/.test(ua)) return 'android';
    return 'desktop';
}

function isStandalone(): boolean {
    if ((navigator as any).standalone === true) return true;
    if (window.matchMedia('(display-mode: standalone)').matches) return true;
    return false;
}

let deferredPrompt: any = null;

if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
    });
}

const DISMISS_KEY = 'pwa-install-dismissed';
const DISMISS_DAYS = 7;

function wasDismissedRecently(): boolean {
    const ts = localStorage.getItem(DISMISS_KEY);
    if (!ts) return false;
    return Date.now() - Number(ts) < DISMISS_DAYS * 86400_000;
}

function markDismissed() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
}

function ShareIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" />
            <polyline points="16 6 12 2 8 6" />
            <line x1="12" y1="2" x2="12" y2="15" />
        </svg>
    );
}

export function InstallPrompt() {
    const [open, setOpen] = useState(false);
    const platform = detectPlatform();
    const { t } = useTranslation();

    useEffect(() => {
        const show = () => {
            if (isStandalone()) return;
            if (wasDismissedRecently()) return;
            setOpen(true);
        };

        window.addEventListener('show-install-prompt', show);
        (window as any).__showInstallPrompt = show;

        return () => {
            window.removeEventListener('show-install-prompt', show);
            delete (window as any).__showInstallPrompt;
        };
    }, []);

    const handleAndroidInstall = useCallback(async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (outcome === 'accepted') {
            setOpen(false);
        }
    }, []);

    const handleDismiss = useCallback(() => {
        markDismissed();
        setOpen(false);
    }, []);

    if (typeof window !== 'undefined' && isStandalone()) return null;

    return (
        <Sheet open={open} onOpenChange={(nextOpen) => { if (!nextOpen) handleDismiss(); }}>
            <SheetPopup side="bottom" showCloseButton={false} className="rounded-t-3xl max-w-[480px] mx-auto bg-white dark:bg-neutral-900">
                <SheetClose
                    className="absolute right-4 top-4 p-1 rounded-full hover:bg-black/5 transition-colors z-10"
                    onClick={handleDismiss}
                >
                    <svg className="w-5 h-5 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </SheetClose>

                <SheetHeader className="items-center text-center pt-8 pb-2">
                    <div className="w-16 h-16 rounded-2xl bg-black flex items-center justify-center mb-3 shadow-lg">
                        <img src="/favico.svg" alt="LevelUp" className="w-10 h-10 invert" />
                    </div>
                    <SheetTitle className="text-2xl font-black font-unbounded tracking-tight">
                        {t('Never Miss a Quest')}
                    </SheetTitle>
                    <SheetDescription className="text-sm text-neutral-500 max-w-[300px] leading-relaxed">
                        {t('Add LevelUp to your home screen for instant access. Track quest progress, claim rewards, and get notified — all one tap away.')}
                    </SheetDescription>
                </SheetHeader>

                <div className="px-6 pb-8 pt-2">
                    {platform === 'ios' ? (
                        <div className="space-y-4">
                            <div className="flex items-start gap-4 bg-neutral-50 dark:bg-white/5 rounded-2xl p-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-sm font-bold">1</div>
                                <div className="flex-1 pt-1">
                                    <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{t('Tap the Share button')}</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 flex items-center gap-1">
                                        {t('Tap')} <ShareIcon className="w-4 h-4 inline text-blue-500" /> {t('at the bottom of Safari')}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 bg-neutral-50 dark:bg-white/5 rounded-2xl p-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-sm font-bold">2</div>
                                <div className="flex-1 pt-1">
                                    <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{t('Select "Add to Home Screen"')}</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{t('Scroll down in the share menu to find it')}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 bg-neutral-50 dark:bg-white/5 rounded-2xl p-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-sm font-bold">3</div>
                                <div className="flex-1 pt-1">
                                    <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{t('Tap "Add"')}</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{t("You're all set! LevelUp will appear on your home screen")}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {deferredPrompt ? (
                                <Button className="w-full h-14 rounded-2xl text-base font-bold" onClick={handleAndroidInstall}>
                                    {t('Install LevelUp App')}
                                </Button>
                            ) : (
                                <>
                                    <div className="flex items-start gap-4 bg-neutral-50 dark:bg-white/5 rounded-2xl p-4">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-sm font-bold">1</div>
                                        <div className="flex-1 pt-1">
                                            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{t('Tap the menu button')}</p>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{t('Tap ⋮ at the top-right of Chrome')}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 bg-neutral-50 dark:bg-white/5 rounded-2xl p-4">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-sm font-bold">2</div>
                                        <div className="flex-1 pt-1">
                                            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{t('Select "Add to Home screen"')}</p>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{t('Confirm by tapping "Install"')}</p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    <button
                        onClick={handleDismiss}
                        className="w-full mt-2 py-3 text-sm font-medium text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
                    >
                        {t('Not now')}
                    </button>
                </div>
            </SheetPopup>
        </Sheet>
    );
}
