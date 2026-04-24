import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { setAuthToken, setRefreshToken, setUserAvatar, setUserNickname, consumePostLoginRedirect, parseApiError } from '@/api/client';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { getFacebookRegistrationEventId, getFacebookRegistrationTrackingData, shouldTrackCompleteRegistration, trackFacebookCompleteRegistration } from '@/lib/facebookTracking';

type VerifyStatus = 'loading' | 'success' | 'error';

export function EmailVerify() {
    const { t } = useTranslation();
    const [status, setStatus] = useState<VerifyStatus>('loading');
    const [errorMsg, setErrorMsg] = useState('');

    const getVerifyErrorMessage = (code?: string, fallbackMessage?: string) => {
        switch (code) {
            case '40103':
                return t('Invalid or expired login link.');
            case '40104':
                return t('This login link has expired.');
            case '40105':
                return t('This login link has already been used.');
            case '403025':
                return t('This email is already bound to another account.');
            case '40901':
                return t('Unable to complete email verification due to an account conflict.');
            default:
                return fallbackMessage || t('Failed to verify login link. Please try again.');
        }
    };

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        const redirect = params.get('redirect');

        if (!token) {
            setStatus('error');
            setErrorMsg(t('Invalid or expired login link.'));
            return;
        }

        let cancelled = false;

        const tracking = getFacebookRegistrationTrackingData({ createEventId: false });
        const verifyParams = new URLSearchParams({ token });
        Object.entries(tracking).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                verifyParams.set(key, String(value));
            }
        });

        fetch(`/api/auth/email/verify?${verifyParams.toString()}`, {
            method: 'GET',
        })
            .then(async (res) => {
                if (cancelled) return;
                const text = await res.text();
                const json = text ? JSON.parse(text) : null;

                if (!res.ok || !json?.data) {
                    setStatus('error');
                    setErrorMsg(getVerifyErrorMessage(json?.code != null ? String(json.code) : undefined, json?.message || t('Invalid or expired login link.')));
                    return;
                }

                const data = json.data;
                if (data.accessToken || data.token) {
                    setAuthToken(data.accessToken || data.token);
                }
                if (data.refreshToken) {
                    setRefreshToken(data.refreshToken);
                }
                if (data.avatarUrl || data.headPhotoUrl) {
                    setUserAvatar(data.avatarUrl || data.headPhotoUrl);
                }
                if (data.nickname) {
                    setUserNickname(data.nickname);
                }
                if (shouldTrackCompleteRegistration(data)) {
                    trackFacebookCompleteRegistration(getFacebookRegistrationEventId(), tracking.fbpixel_id);
                }

                setStatus('success');

                setTimeout(() => {
                    const savedRedirect = consumePostLoginRedirect();
                    const target = redirect || data.redirectUrl || savedRedirect || '/';
                    window.location.href = target;
                }, 1500);
            })
            .catch((error) => {
                if (cancelled) return;
                setStatus('error');
                const parsed = parseApiError(error);
                setErrorMsg(getVerifyErrorMessage(parsed.code, parsed.message || t('Failed to verify login link. Please try again.')));
            });

        return () => {
            cancelled = true;
        };
    }, [t]);

    return (
        <div className="relative flex min-h-screen flex-col selection:bg-purple-500/30 overflow-hidden text-foreground">
            <AnimatedBackground backgroundImage="/login-bg.jpeg" />

            <div className="container flex flex-1 flex-col items-center justify-center px-8 mx-auto">
                <div className="w-full max-w-[420px] flex flex-col items-center gap-6">
                    <div className="flex flex-col items-center gap-4 py-8 px-8 rounded-2xl bg-white/80 dark:bg-black/50 backdrop-blur-3xl border border-white/40 w-full">
                        {status === 'loading' && (
                            <>
                                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                <p className="text-sm font-bold font-unbounded">{t('Verifying your login link...')}</p>
                            </>
                        )}
                        {status === 'success' && (
                            <>
                                <CheckCircle className="h-10 w-10 text-green-500" />
                                <p className="text-sm font-bold font-unbounded">{t('Login successful!')}</p>
                                <p className="text-xs text-muted-foreground">{t('Redirecting...')}</p>
                            </>
                        )}
                        {status === 'error' && (
                            <>
                                <XCircle className="h-10 w-10 text-red-500" />
                                <p className="text-sm font-bold font-unbounded text-center">{errorMsg}</p>
                                <Button
                                    variant="ghost"
                                    className="mt-2 h-12 px-8 text-sm font-bold uppercase tracking-widest bg-white/80 dark:bg-black/50 backdrop-blur-3xl border border-white/40 hover:bg-white/90 dark:hover:bg-black/60 rounded-2xl font-unbounded"
                                    onClick={() => { window.location.href = '/login'; }}
                                >
                                    {t('Back to Login')}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
