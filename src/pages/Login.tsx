import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { setPostLoginRedirect, apiFetch, parseApiError } from '@/api/client';
import { useTheme } from '@/components/theme-provider'; // Verified import
import { AnimatedBackground } from '@/components/ui/animated-background';
import { GoogleIcon, XIcon /* , AppleIcon, TiktokIcon, FacebookIcon */ } from '@/components/icons/SocialIcons';
import { LegalSheet } from '@/components/legal/LegalSheet';
import { getFacebookRegistrationTrackingData, persistFacebookTrackingData } from '@/lib/facebookTracking';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Moon, Sun, Mail, ArrowRight, Loader2, CheckCircle, ExternalLink, X } from "lucide-react"


function ModeToggleCustom() {
    const { theme, setTheme } = useTheme()

    return (
        <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="hover:text-primary transition-colors outline-none"
        >
            <span className="sr-only">Toggle theme</span>
            {theme === "dark" ? (
                <Sun className="h-4 w-4" />
            ) : (
                <Moon className="h-4 w-4" />
            )}
        </button>
    )
}

export default function Login() {
    const { t, i18n } = useTranslation();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [showDeBoxHint, setShowDeBoxHint] = useState<boolean>(false);
    const [termsOpen, setTermsOpen] = useState(false);
    const [privacyOpen, setPrivacyOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [emailSending, setEmailSending] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [showWebviewHint, setShowWebviewHint] = useState(false);
    const [isInAppWebview, setIsInAppWebview] = useState(false);

    const getEmailRequestErrorMessage = (error: unknown) => {
        const { code, message } = parseApiError(error);
        switch (code) {
            case '40002':
                return t('Please enter a valid email address');
            case '40003':
                return t('email_alias_not_allowed');
            case '40004':
                return t('Invalid redirect URL.');
            case '50201':
                return t('Failed to send login link. Please try again.');
            default:
                return message || t('Failed to send login link. Please try again.');
        }
    };

    const redirectBase = typeof window !== "undefined" ? window.location.origin : "https://levelup.land";
    const oauthCallbacks = {
        google: `${redirectBase}/oauth/google/callback/`,
        facebook: `${redirectBase}/oauth/facebook/callback/`,
        x: `${redirectBase}/oauth/x/callback/`,
    } as const;

    function randomString(len: number) {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let out = "";
        for (let i = 0; i < len; i += 1) {
            out += chars[Math.floor(Math.random() * chars.length)];
        }
        return out;
    }

    async function sha256Base64Url(input: string) {
        const data = new TextEncoder().encode(input);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const bytes = new Uint8Array(hashBuffer);
        let str = "";
        for (let i = 0; i < bytes.length; i += 1) {
            str += String.fromCharCode(bytes[i]);
        }
        return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }

    useEffect(() => {
        if (typeof window === "undefined") return;
        const params = new URLSearchParams(window.location.search || "");
        const redirect = params.get("redirect");
        if (redirect && redirect.startsWith("/")) {
            setPostLoginRedirect(redirect);
        }
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const ua = window.navigator.userAgent || "";
        setShowDeBoxHint(/DeBox/i.test(ua));
        const inApp = /FBAN|FBAV|Instagram|Messenger|WhatsApp|musical_ly|TikTok|BytedanceWebview|Line\/|LIFF|MicroMessenger|WeChat|Snapchat/i.test(ua);
        setIsInAppWebview(inApp);
    }, []);

    const handleOpenInBrowser = async () => {
        const url = window.location.href;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(url);
            }
        } catch {
            // ignore clipboard failure
        }
    };

    const handleLogin = async (provider: string) => {
        if (isInAppWebview && (provider === "google" || provider === "x")) {
            setShowWebviewHint(true);
            return;
        }
        setIsLoading(true);
        try {
            getFacebookRegistrationTrackingData({ createEventId: true });
            persistFacebookTrackingData(window.location.href);
            if (provider === "google") {
                const state = randomString(20);
                const nonce = randomString(20);
                sessionStorage.setItem("google_oauth_state", state);
                const params = new URLSearchParams({
                    client_id: "929231203492-ukrd8hd6e25p0kqkui0nilsbhkbl242r.apps.googleusercontent.com",
                    redirect_uri: oauthCallbacks.google,
                    response_type: "id_token",
                    scope: "openid email profile",
                    state,
                    nonce,
                    prompt: "consent",
                });
                window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
                return;
            }

            if (provider === "facebook") {
                const state = randomString(20);
                sessionStorage.setItem("facebook_oauth_state", state);
                const params = new URLSearchParams({
                    client_id: "1254390833414353",
                    redirect_uri: oauthCallbacks.facebook,
                    response_type: "token",
                    scope: "email public_profile",
                    state,
                });
                window.location.assign(`https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`);
                return;
            }

            if (provider === "x") {
                const state = randomString(24);
                const codeVerifier = randomString(64);
                const codeChallenge = await sha256Base64Url(codeVerifier);
                localStorage.setItem("x_oauth_state", state);
                localStorage.setItem("x_code_verifier", codeVerifier);
                const params = new URLSearchParams({
                    response_type: "code",
                    client_id: "WDZWNjc3aUpyZjJXd0MxOFhsQjQ6MTpjaQ",
                    redirect_uri: oauthCallbacks.x,
                    scope: "users.read tweet.read offline.access",
                    state,
                    code_challenge: codeChallenge,
                    code_challenge_method: "S256",
                });
                window.location.assign(`https://twitter.com/i/oauth2/authorize?${params.toString()}`);
                return;
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailLogin = async () => {
        const trimmed = email.trim();
        if (!trimmed) return;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setEmailError(t('Please enter a valid email address'));
            return;
        }
        if (/\+.+@/.test(trimmed)) {
            setEmailError(t('email_alias_not_allowed'));
            return;
        }
        setEmailSending(true);
        setEmailError('');
        try {
            const redirectUrl = localStorage.getItem('postLoginRedirect') || '/';
            await apiFetch('/auth/email/send-magic-link', {
                method: 'POST',
                body: JSON.stringify({
                    email: trimmed,
                    redirectUrl,
                    lang: i18n.language,
                    ...getFacebookRegistrationTrackingData({ createEventId: true }),
                }),
            });
            setEmailSent(true);
        } catch (error) {
            setEmailError(getEmailRequestErrorMessage(error));
        } finally {
            setEmailSending(false);
        }
    };

    return (
        <div className="relative flex min-h-screen flex-col selection:bg-purple-500/30 overflow-hidden text-foreground">
            <AnimatedBackground backgroundImage="/login-bg.jpeg" />
            <Helmet>
                <title>Login | Level Up</title>
            </Helmet>

            {/* Top Left Logo - Fixed & Small */}
            <div className="fixed top-6 left-8 z-50 flex items-center">
                <div className="h-10 w-10 flex items-center justify-center bg-white/50 backdrop-blur-md rounded-xl shadow-sm p-2">
                    <img src="/icon-512.png" alt="Quest Logo" className="w-full h-full object-contain" />
                </div>
            </div>

            {/* Editorial Header / Top Controls - Minimalist */}
            <div className="fixed top-6 right-8 z-50 flex items-center gap-6 text-sm font-medium tracking-widest text-muted-foreground mix-blend-difference">
                {/* Re-implementing controls with custom 'Magazine' style */}
                {/* hide language switcher and theme toggle for now */}
                <div className="flex items-center gap-4 invisible">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="hover:text-primary transition-colors uppercase tracking-widest outline-none">
                                {i18n.language?.split('-')[0].toUpperCase() || 'EN'}
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white/90 backdrop-blur-xl border-white/20">
                            {[
                                { code: 'en', label: 'English' },
                                { code: 'zh-TW', label: '繁體中文' },
                                { code: 'vi', label: 'Tiếng Việt' },
                                { code: 'ja', label: '日本語' },
                                { code: 'id', label: 'Indonesian' },
                                { code: 'fr', label: 'Français' },
                                { code: 'de', label: 'Deutsch' },
                            ].map((lang) => (
                                <DropdownMenuItem
                                    key={lang.code}
                                    onClick={() => i18n.changeLanguage(lang.code)}
                                    className="font-unbounded text-xs uppercase tracking-wider cursor-pointer"
                                >
                                    {lang.label}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <span className="w-px h-3 bg-current opacity-50" />
                    <ModeToggleCustom />
                </div>
            </div>

            <div className="container flex flex-1 flex-col items-center justify-center px-8 mx-auto pointer-events-none">
                {/* Main Content Area - Centered Editorial Block */}
                <div className="w-full max-w-[420px] pointer-events-auto">


                    {/* Headline - Fashion Typography */}
                    <div className="text-center space-y-4 mb-12">
                        <h1 className="text-5xl md:text-5xl font-black tracking-tighter uppercase leading-[1.1] mix-blend-overlay opacity-90 font-unbounded">
                            {t('titleLine1')}<br />
                            <span className="text-primary/80">{t('titleLine2')}</span>
                        </h1>
                        <p className="text-sm font-medium tracking-normal text-muted-foreground opacity-80 max-w-[280px] mx-auto leading-relaxed font-unbounded">
                            {t('slogan')}
                        </p>
                    </div>

                    {/* Actions Block */}
                    <div className="flex flex-col space-y-6 w-full backdrop-blur-[2px]">
                        <p className="text-center text-[12px] text-primary/60 tracking-normal mb-4">
                            {t('Sign in with')}
                        </p>

                        <div className="flex flex-col gap-5 w-full">
                            <Button
                                variant="ghost"
                                className="w-full justify-center gap-3 h-14 text-lg font-bold uppercase tracking-widest shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] bg-white/80 dark:bg-black/50 backdrop-blur-3xl border border-white/40 hover:bg-white/90 dark:hover:bg-black/60 hover:scale-[1.02] transition-all duration-500 rounded-2xl font-unbounded"
                                disabled={isLoading}
                                onClick={() => handleLogin('google')}
                            >
                                <GoogleIcon className="h-5 w-5" />
                                Google
                            </Button>
                            <Button
                                variant="ghost"
                                className="w-full justify-center gap-3 h-14 text-lg font-bold uppercase tracking-widest shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] bg-white/80 dark:bg-black/50 backdrop-blur-3xl border border-white/40 hover:bg-white/90 dark:hover:bg-black/60 hover:scale-[1.02] transition-all duration-500 rounded-2xl font-unbounded"
                                disabled={isLoading}
                                onClick={() => handleLogin('x')}
                            >
                                <XIcon className="h-5 w-5" />
                                X
                            </Button>
                        </div>

                        <div className="flex items-center gap-4 py-1 opacity-80">
                            <div className="h-px flex-1 bg-primary/20" />
                            <span className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground">Or</span>
                            <div className="h-px flex-1 bg-primary/20" />
                        </div>

                        {emailSent ? (
                            <div className="flex flex-col items-center gap-3 py-4 px-6 rounded-2xl bg-white/80 dark:bg-black/50 backdrop-blur-3xl border border-white/40">
                                <CheckCircle className="h-8 w-8 text-green-500" />
                                <p className="text-sm font-bold text-center font-unbounded">{t('Check your email')}</p>
                                <p className="text-xs text-muted-foreground text-center leading-relaxed">
                                    {t('We sent a login link to')} <span className="font-semibold text-foreground">{email.trim()}</span>
                                </p>
                                <button
                                    className="text-[10px] uppercase tracking-widest text-primary/60 hover:text-primary mt-2 transition-colors"
                                    onClick={() => { setEmailSent(false); setEmail(''); }}
                                >
                                    {t('Use a different email')}
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3 w-full">
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/60" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                                        onKeyDown={(e) => { if (e.key === 'Enter') handleEmailLogin(); }}
                                        placeholder={t('Enter your email')}
                                        className="w-full h-14 pl-12 pr-4 text-sm font-medium bg-white/80 dark:bg-black/50 backdrop-blur-3xl border border-white/40 rounded-2xl outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/40 font-unbounded"
                                    />
                                </div>
                                {emailError && (
                                    <p className="text-xs text-red-500 px-1">{emailError}</p>
                                )}
                                <Button
                                    variant="ghost"
                                    className="w-full justify-center gap-2.5 h-12 text-sm font-bold uppercase tracking-widest shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] bg-white/80 dark:bg-black/50 backdrop-blur-3xl border border-white/40 hover:bg-white/90 dark:hover:bg-black/60 hover:scale-[1.02] transition-all duration-500 rounded-2xl font-unbounded"
                                    disabled={emailSending || !email.trim()}
                                    onClick={handleEmailLogin}
                                >
                                    {emailSending ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <ArrowRight className="h-4 w-4" />
                                    )}
                                    {t('Send Login Link')}
                                </Button>
                            </div>
                        )}

                        {/* === Commented out: "Or" divider + icon login buttons (Facebook/Apple/TikTok not yet supported) ===
                        <div className="flex items-center gap-4 py-1 opacity-80">
                            <div className="h-px flex-1 bg-primary/20" />
                            <span className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground">Or</span>
                            <div className="h-px flex-1 bg-primary/20" />
                        </div>

                        <div className="flex items-center justify-center gap-8">
                            <button
                                onClick={() => handleLogin('x')}
                                className="group relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/30 dark:bg-black/30 backdrop-blur-3xl border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-110 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]"
                            >
                                <XIcon className="h-5 w-5 fill-current opacity-70 group-hover:opacity-100" />
                            </button>

                            <button
                                onClick={() => handleLogin('apple')}
                                className="group relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/30 dark:bg-black/30 backdrop-blur-3xl border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-110 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] opacity-50"
                            >
                                <AppleIcon className="h-5 w-5 fill-current opacity-70 group-hover:opacity-100" />
                            </button>

                            <button
                                onClick={() => handleLogin('tiktok')}
                                className="group relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/30 dark:bg-black/30 backdrop-blur-3xl border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-110 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] opacity-50"
                            >
                                <TiktokIcon className="h-5 w-5 fill-current opacity-70 group-hover:opacity-100" />
                            </button>
                        </div>
                        === End commented out section === */}
                    </div>

                    <div className="mt-16 text-center text-[10px] uppercase tracking-widest text-muted-foreground/60 px-8 leading-relaxed">
                        By entering you agree to our{' '}
                        <button type="button" onClick={() => setTermsOpen(true)} className="border-b border-primary/30 hover:text-primary">Terms</button>
                        {' '}&{' '}
                        <button type="button" onClick={() => setPrivacyOpen(true)} className="border-b border-primary/30 hover:text-primary">Policy</button>.
                    </div>
                </div>
            </div>

            {showWebviewHint && (
                <div className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm" onClick={() => setShowWebviewHint(false)}>
                    <div
                        className="fixed left-0 right-0 bottom-0 z-[120] px-4 pb-4 animate-in slide-in-from-bottom duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mx-auto w-full max-w-[480px] rounded-3xl border border-white/20 bg-zinc-800/95 backdrop-blur-xl p-6 text-white shadow-2xl">
                            <div className="flex justify-center mb-4">
                                <div className="w-10 h-1 rounded-full bg-white/20" />
                            </div>

                            <button
                                onClick={() => setShowWebviewHint(false)}
                                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <X className="w-4 h-4 text-white/60" />
                            </button>

                            <div className="text-center mb-5">
                                <ExternalLink className="w-8 h-8 text-white mx-auto mb-3" />
                                <p className="text-sm font-black uppercase tracking-wider mb-2">
                                    {t('webview_hint_title')}
                                </p>
                                <p className="text-xs text-white/70 leading-relaxed">
                                    {t('webview_hint_desc')}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/15 bg-black/20 p-4 mb-5">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-white/90 mb-2">
                                    {t('webview_hint_how')}
                                </p>
                                <p className="text-xs text-white/75 leading-relaxed">{t('webview_hint_step1')}</p>
                                <p className="text-xs text-white/75 leading-relaxed">{t('webview_hint_step2')}</p>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Button
                                    className="w-full h-11 rounded-xl bg-primary text-white font-bold text-sm"
                                    onClick={handleOpenInBrowser}
                                >
                                    {t('Copy Link')}
                                </Button>
                                <div className="flex items-center gap-3 opacity-60">
                                    <div className="h-px flex-1 bg-white/20" />
                                    <span className="text-[9px] uppercase tracking-[0.15em] text-white/50">{t('Or')}</span>
                                    <div className="h-px flex-1 bg-white/20" />
                                </div>
                                <p className="text-xs text-white/60 text-center leading-relaxed">
                                    {t('webview_hint_email_alt')}
                                </p>
                                <Button
                                    variant="ghost"
                                    className="w-full h-11 rounded-xl border border-white/20 text-white/80 font-bold text-sm hover:bg-white/10"
                                    onClick={() => {
                                        setShowWebviewHint(false);
                                        setTimeout(() => {
                                            document.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
                                        }, 100);
                                    }}
                                >
                                    <Mail className="w-4 h-4 mr-2" />
                                    {t('webview_hint_use_email')}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showDeBoxHint ? (
                <div className="fixed left-0 right-0 bottom-0 z-[120] px-4 pb-4">
                    <div className="mx-auto w-full max-w-[480px] rounded-t-3xl rounded-b-2xl border border-white/20 bg-zinc-800/95 backdrop-blur-xl p-5 text-white shadow-2xl">
                        <p className="text-sm font-black uppercase tracking-wider text-center mb-2">
                            {t('OPEN IN SYSTEM BROWSER')}
                        </p>
                        <p className="text-xs text-white/70 leading-relaxed text-center mb-4">
                            {t('For stable login, please open this page in your system browser.')}
                        </p>
                        <div className="rounded-2xl border border-white/15 bg-black/20 p-4 mb-4">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-white/90 mb-2">
                                {t('HOW TO OPEN IN BROWSER')}
                            </p>
                            <p className="text-xs text-white/75 leading-relaxed">{t('Tap ... in the top-right corner.')}</p>
                            <p className="text-xs text-white/75 leading-relaxed">{t('Select Open in Browser.')}</p>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                className="flex-1 h-10 rounded-xl bg-primary text-white font-bold"
                                onClick={handleOpenInBrowser}
                            >
                                {t('Copy Link')}
                            </Button>
                            <Button
                                variant="ghost"
                                className="h-10 px-4 rounded-xl border border-white/20 text-white/80"
                                onClick={() => setShowDeBoxHint(false)}
                            >
                                {t('Close')}
                            </Button>
                        </div>
                    </div>
                </div>
            ) : null}

            <LegalSheet type="terms" open={termsOpen} onOpenChange={setTermsOpen} />
            <LegalSheet type="privacy" open={privacyOpen} onOpenChange={setPrivacyOpen} />
        </div>
    );
}

// Inline Custom Minimal Theme Toggle
