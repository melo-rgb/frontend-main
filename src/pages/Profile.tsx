import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Camera, ChevronLeft, Mail, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { XIcon, TelegramIcon, GoogleIcon, FacebookIcon } from "@/components/icons/SocialIcons";
import { toastManager } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { apiFetch, getAuthToken, getUserAvatar, getUserNickname, parseApiError, setUserAvatar, setUserNickname } from "@/api/client";
import { useTranslation } from "react-i18next";

type MeResponse = {
    id?: string | number;
    uid?: string | number;
    provider?: string;
    providerUserId?: string;
    email?: string;
    nickname?: string;
    avatarUrl?: string;
    status?: string;
    region?: string;
    bindX?: boolean;
    bindDiscord?: boolean;
    bindTelegram?: boolean;
    xUserId?: string;
    xUsername?: string;
    discordUserId?: string;
    discordUsername?: string;
    facebookUserId?: string;
    facebookUsername?: string;
    telegramId?: string;
    telegramName?: string;
    googleUserId?: string;
    googleEmail?: string;
    appleUserId?: string;
    createdAt?: string;
    updatedAt?: string;
};

interface AccountItemProps {
    icon: React.ReactNode;
    label: string;
    isConnected: boolean;
    displayValue?: string;
    onConnect?: () => void;
    isComingSoon?: boolean;
}

const AccountItem: React.FC<AccountItemProps> = ({
    icon,
    label,
    isConnected,
    displayValue,
    onConnect,
    isComingSoon
}) => {
    const { t } = useTranslation();
    return (
        <div className="flex items-center justify-between gap-3 w-full group">
            <div className="flex items-center gap-3 shrink-0">
                <div className="w-10 h-10 rounded-[12px] bg-black/5 dark:bg-white/5 flex items-center justify-center text-foreground border border-border/40 group-hover:border-primary/20 transition-colors">
                    {icon}
                </div>
                <span className="text-sm font-bold">{label}</span>
            </div>
            <div className="flex-1 min-w-0 flex justify-end">
                {isConnected ? (
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-4 rounded-[12px] border-border/60 text-foreground/80 text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all font-mono min-w-0 w-auto max-w-full"
                        style={{ maxWidth: '100%' }}
                    >
                        <span className="truncate max-w-full">{displayValue || t("Bound")}</span>
                    </Button>
                ) : (
                    <Button
                        size="sm"
                        onClick={onConnect}
                        className={cn(
                            "h-8 px-4 rounded-[12px] bg-primary/90 text-primary-foreground text-[10px] font-black uppercase tracking-widest hover:bg-primary transition-all active:scale-95 border border-white/20 backdrop-blur-sm shrink-0 max-w-full",
                            isComingSoon && "opacity-30"
                        )}
                    >
                        <span className="truncate max-w-full">{t("Connect")}</span>
                    </Button>
                )}
            </div>
        </div>
    );
};

export function Profile() {
    const { t, i18n } = useTranslation();
    const getBindEmailErrorMessage = (error: unknown) => {
        const { code, message } = parseApiError(error);
        switch (code) {
            case '40002':
                return t('Please enter a valid email address');
            case '40003':
                return t('email_alias_not_allowed');
            case '40004':
                return t('Invalid redirect URL.');
            case '403025':
                return t('This email is already bound to another account.');
            case '40901':
                return t('Unable to bind this email due to an account conflict.');
            case '50201':
                return t('Failed to send login link. Please try again.');
            default:
                return message || t('Failed to send login link. Please try again.');
        }
    };

    const startBindTelegram = () => {
        if (typeof window === 'undefined') return;
        const redirectBase = window.location.origin;
        const host = window.location.hostname;
        const botId =
            host === 'levelup.land' || host === 'www.levelup.land'
                ? '8156123678'
                : '8536495989';
        const returnTo = `${redirectBase}/oauth/telegram/bind/`;
        const params = new URLSearchParams({
            bot_id: botId,
            origin: redirectBase,
            request_access: 'write',
            return_to: returnTo,
        });
        const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        localStorage.setItem('postLoginRedirect', currentPath);
        window.location.assign(`https://oauth.telegram.org/auth?${params.toString()}`);
    };

    const startBindDiscord = () => {
        if (typeof window === 'undefined') return;
        const redirectBase = window.location.origin;
        const state = Math.random().toString(36).slice(2, 14);
        const redirectUri = `${redirectBase}/oauth/discord/callback`;
        const params = new URLSearchParams({
            client_id: '1491170513949691984',
            response_type: 'code',
            redirect_uri: redirectUri,
            scope: 'identify',
            state,
        });
        const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        localStorage.setItem('postLoginRedirect', currentPath);
        localStorage.setItem('discord_bind_state', state);
        window.location.assign(`https://discord.com/oauth2/authorize?${params.toString()}`);
    };

    useEffect(() => {
        if (typeof document === 'undefined') return;
        const targetTitle = "Profile | Level Up";
        if (document.title === "" || document.title.includes("localhost") || document.title.includes("://")) {
            document.title = targetTitle;
        }
    }, []);
    const [userAvatar, setAvatar] = useState<string | null>(getUserAvatar());
    const [nickname, setName] = useState<string>(getUserNickname() || "Guest");
    const [userId, setUserId] = useState<string>("-");
    const [profile, setProfile] = useState<MeResponse>({});
    const [xUserId, setXUserId] = useState<string>("");
    const [xUsername, setXUsername] = useState<string>("");
    const [showEmailDrawer, setShowEmailDrawer] = useState(false);
    const [bindEmail, setBindEmail] = useState('');
    const [bindEmailError, setBindEmailError] = useState('');
    const [bindEmailSending, setBindEmailSending] = useState(false);
    const [bindEmailSent, setBindEmailSent] = useState(false);
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [editNickname, setEditNickname] = useState('');
    const [editNicknameError, setEditNicknameError] = useState('');
    const [editAvatarPreview, setEditAvatarPreview] = useState<string | null>(null);
    const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null);
    const [avatarError, setAvatarError] = useState('');
    const [editSaving, setEditSaving] = useState(false);
    const navigate = useNavigate();
    const AVATAR_MAX_SIZE = 2 * 1024 * 1024;
    const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    const handleBindEmail = async () => {
        const trimmed = bindEmail.trim();
        if (!trimmed) return;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setBindEmailError(t('Please enter a valid email address'));
            return;
        }
        if (/\+.+@/.test(trimmed)) {
            setBindEmailError(t('email_alias_not_allowed'));
            return;
        }
        setBindEmailSending(true);
        setBindEmailError('');
        try {
            const redirectUrl = `${window.location.pathname}${window.location.search}${window.location.hash}` || '/profile';
            await apiFetch('/auth/email/bind', {
                method: 'POST',
                body: JSON.stringify({ email: trimmed, redirectUrl, lang: i18n.language }),
            });
            setBindEmailSent(true);
        } catch (error) {
            setBindEmailError(getBindEmailErrorMessage(error));
        } finally {
            setBindEmailSending(false);
        }
    };

    const openEditProfile = () => {
        setEditNickname(nickname);
        setEditNicknameError('');
        setAvatarError('');
        setEditAvatarPreview(userAvatar);
        setEditAvatarFile(null);
        setShowEditProfile(true);
    };

    const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarError('');
        if (!AVATAR_TYPES.includes(file.type)) {
            setAvatarError(t('avatar_format_error'));
            e.target.value = '';
            return;
        }
        if (file.size > AVATAR_MAX_SIZE) {
            setAvatarError(t('avatar_size_error'));
            e.target.value = '';
            return;
        }
        setEditAvatarFile(file);
        const reader = new FileReader();
        reader.onload = () => setEditAvatarPreview(reader.result as string);
        reader.readAsDataURL(file);
    };

    const uploadAvatar = async (file: File) => {
        const presignRes = await apiFetch<{ data?: { uploadUrl?: string; fileUrl?: string; objectKey?: string; headers?: Record<string, string> } }>('/users/avatar/presign', {
            method: 'POST',
            body: JSON.stringify({
                fileName: file.name,
                contentType: file.type,
                size: file.size,
            }),
        });
        const uploadUrl = presignRes?.data?.uploadUrl;
        const fileUrl = presignRes?.data?.fileUrl;
        const objectKey = presignRes?.data?.objectKey;
        if (!uploadUrl || !fileUrl || !objectKey) {
            throw new Error('avatar presign failed');
        }

        const uploadHeaders: Record<string, string> = { ...(presignRes?.data?.headers || {}) };
        if (!uploadHeaders['Content-Type'] && file.type) {
            uploadHeaders['Content-Type'] = file.type;
        }
        const uploadRes = await fetch(uploadUrl, {
            method: 'PUT',
            headers: uploadHeaders,
            body: file,
        });
        if (!uploadRes.ok) {
            throw new Error('avatar upload failed');
        }

        const confirmRes = await apiFetch<{ data?: { avatarUrl?: string; headPhotoUrl?: string } }>('/users/avatar', {
            method: 'POST',
            body: JSON.stringify({ fileUrl }),
        });
        return confirmRes?.data?.avatarUrl || confirmRes?.data?.headPhotoUrl || fileUrl;
    };

    const handleSaveProfile = async () => {
        const trimmed = editNickname.trim();
        if (!trimmed) {
            setEditNicknameError(t('nickname_required'));
            return;
        }
        if (/^\s|\s$/.test(editNickname)) {
            setEditNicknameError(t('nickname_no_leading_trailing_space'));
            return;
        }
        if (!/[\p{L}\p{N}]/u.test(trimmed)) {
            setEditNicknameError(t('nickname_invalid'));
            return;
        }

        setEditSaving(true);
        setEditNicknameError('');
        try {
            let newAvatarUrl: string | undefined;
            if (editAvatarFile) {
                newAvatarUrl = await uploadAvatar(editAvatarFile);
            }

            await apiFetch('/users/me', {
                method: 'PATCH',
                body: JSON.stringify({
                    nickname: trimmed,
                }),
            });

            setName(trimmed);
            setUserNickname(trimmed);
            if (newAvatarUrl) {
                setAvatar(newAvatarUrl);
                setUserAvatar(newAvatarUrl);
            }
            setShowEditProfile(false);
            toastManager.add({ type: 'success', title: t('Profile updated') });
        } catch (error) {
            const { code } = parseApiError(error);
            let title = t('Failed to update profile');
            if (code === '40005') {
                title = t('Invalid avatar URL.');
            } else if (code === '403026') {
                title = t('This avatar file is not allowed.');
            } else if (code === '40006') {
                title = t('nickname_required');
            } else if (code === '40007') {
                title = t('nickname_too_long');
            } else if (code === '40008') {
                title = t('nickname_invalid');
            }
            toastManager.add({ type: 'error', title });
        } finally {
            setEditSaving(false);
        }
    };

    useEffect(() => {
        const tgBindErrorCode = localStorage.getItem('tg_bind_error_code');
        const tgBindErrorMessage = localStorage.getItem('tg_bind_error_message');
        if (tgBindErrorCode) {
            localStorage.removeItem('tg_bind_error_code');
            localStorage.removeItem('tg_bind_error_message');
            if (tgBindErrorCode === '403005') {
                toastManager.add({ type: 'error', title: t('This Telegram account is already bound to another account.') });
            } else if (tgBindErrorMessage) {
                toastManager.add({ type: 'error', title: tgBindErrorMessage });
            }
        }
    }, [t]);

    useEffect(() => {
        const discordBindErrorCode = localStorage.getItem('discord_bind_error_code');
        const discordBindErrorMessage = localStorage.getItem('discord_bind_error_message');
        if (!discordBindErrorCode && !discordBindErrorMessage) return;
        localStorage.removeItem('discord_bind_error_code');
        localStorage.removeItem('discord_bind_error_message');

        let title = discordBindErrorMessage || t('Failed to bind Discord. Please try again.');
        if (discordBindErrorCode === '403006') {
            title = t('This Discord account is already bound to another account.');
        } else if (discordBindErrorCode === '40106') {
            title = t('Invalid Discord authorization. Please try again.');
        } else if (discordBindErrorCode === '50202') {
            title = t('Discord service is temporarily unavailable. Please try again later.');
        } else if (discordBindErrorCode === '50203') {
            title = t('Failed to bind Discord. Please try again.');
        }

        toastManager.add({ type: 'error', title });
    }, [t]);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            return;
        }

        let cancelled = false;
        apiFetch<{ data?: MeResponse }>("/users/me")
            .then((res) => {
                if (cancelled) return;
                const data = res?.data || {};
                setProfile(data);
                if (data.avatarUrl) {
                    setUserAvatar(data.avatarUrl);
                    setAvatar(data.avatarUrl);
                }
                if (data.nickname) {
                    setUserNickname(data.nickname);
                    setName(data.nickname);
                }
                if (data.uid !== undefined && data.uid !== null) {
                    setUserId(String(data.uid));
                } else if (data.id !== undefined && data.id !== null) {
                    // Backward compatibility for environments not yet returning uid
                    setUserId(String(data.id));
                }
                if (data.xUserId) {
                    setXUserId(String(data.xUserId));
                }
                if (data.xUsername) {
                    setXUsername(String(data.xUsername));
                }
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const startBindX = async () => {
        const state = Math.random().toString(36).slice(2, 10);
        const codeVerifier = Math.random().toString(36).repeat(4).slice(0, 64);
        const data = new TextEncoder().encode(codeVerifier);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const bytes = new Uint8Array(hashBuffer);
        let str = "";
        for (let i = 0; i < bytes.length; i += 1) {
            str += String.fromCharCode(bytes[i]);
        }
        const codeChallenge = btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

        localStorage.setItem("x_bind_state", state);
        localStorage.setItem("x_bind_code_verifier", codeVerifier);

        const redirectBase = typeof window !== 'undefined' ? window.location.origin : 'https://backend-dev.levelup.land';
        const params = new URLSearchParams({
            response_type: "code",
            client_id: "WDZWNjc3aUpyZjJXd0MxOFhsQjQ6MTpjaQ",
            redirect_uri: `${redirectBase}/oauth/x/bind/`,
            scope: "users.read tweet.read offline.access",
            state,
            code_challenge: codeChallenge,
            code_challenge_method: "S256",
        });

        window.location.assign(`https://twitter.com/i/oauth2/authorize?${params.toString()}`);
    };

    return (
        <div className="relative min-h-screen pb-32 overflow-x-hidden bg-background text-foreground selection:bg-primary/30">
            <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-br from-indigo-100 via-purple-50 to-amber-50 dark:from-indigo-950/50 dark:via-purple-950/50 dark:to-background" />
            <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-purple-500/20 via-blue-400/20 to-transparent blur-3xl transform -translate-y-1/4 -translate-x-1/4" />
            <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(at_top_right,_var(--tw-gradient-stops))] from-amber-400/20 via-orange-300/20 to-transparent blur-3xl transform -translate-y-1/4 translate-x-1/4" />
            <div className="fixed inset-0 z-0 pointer-events-none bg-background/30 backdrop-blur-[100px]" />

            <title>{`${t('Profile')} | Level Up`}</title>

            <div className="fixed top-0 left-0 right-0 z-50 px-6 pt-6 flex items-center justify-between pointer-events-none">
                <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-muted pointer-events-auto shadow-sm border border-border/20"
                    onClick={() => {
                        if (typeof window !== 'undefined' && window.history.length > 1) {
                            window.history.back();
                            return;
                        }
                        navigate({ to: '/tasks' });
                    }}
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>
            </div>

            <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen bg-transparent pt-24 px-6 pb-24">
                <div className="mb-6">
                    <div className="bg-background/80 dark:bg-[#1a1a1a]/40 border border-border/60 hover:border-primary/30 rounded-[12px] p-5 backdrop-blur-md transition-all shadow-sm hover:shadow-md flex items-center gap-5">
                        <Avatar className="w-16 h-16 border border-border/40 shrink-0">
                            <AvatarImage src={userAvatar || undefined} />
                            <AvatarFallback className="text-xl font-black bg-muted">{nickname.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1 flex-1 min-w-0">
                            <h1 className="text-lg font-bold font-unbounded tracking-tight text-foreground">{nickname}</h1>
                            <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest font-mono">UID: {userId}</p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 rounded-[12px] border-border/60 text-foreground/80 text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all shrink-0"
                            onClick={openEditProfile}
                        >
                            <Pencil className="w-3 h-3 mr-1.5" />
                            {t('Edit')}
                        </Button>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-background/80 dark:bg-[#1a1a1a]/40 border border-border/60 hover:border-primary/30 rounded-[12px] p-6 backdrop-blur-md transition-all shadow-sm hover:shadow-md">
                        <div className="flex items-center gap-2.5 mb-6 px-1">
                            <h2 className="text-[12px] font-black font-unbounded uppercase tracking-widest text-muted-foreground">{t('Linked Accounts')}</h2>
                        </div>

                        <div className="space-y-4">
                            <AccountItem
                                icon={<Mail className="w-5 h-5" />}
                                label="Email"
                                isConnected={!!profile.email}
                                displayValue={profile.email}
                                onConnect={() => setShowEmailDrawer(true)}
                            />

                            <AccountItem
                                icon={<XIcon className="w-5 h-5 fill-current" />}
                                label="X"
                                isConnected={!!(xUserId || xUsername)}
                                displayValue={xUsername ? `@${xUsername}` : xUserId}
                                onConnect={startBindX}
                            />

                            <AccountItem
                                icon={<TelegramIcon className="w-5 h-5 fill-current" />}
                                label="Telegram"
                                isConnected={!!profile.bindTelegram}
                                displayValue={profile.telegramName || profile.telegramId}
                                onConnect={startBindTelegram}
                            />

                            <AccountItem
                                icon={<img src="/discord.png" alt="Discord" className="w-6.5 h-6.5 object-contain" />}
                                label="Discord"
                                isConnected={!!profile.bindDiscord}
                                displayValue={profile.discordUsername || profile.discordUserId}
                                onConnect={startBindDiscord}
                            />

                            <AccountItem
                                icon={<GoogleIcon className="w-5 h-5" />}
                                label="Google"
                                isConnected={!!profile.googleEmail}
                                displayValue={profile.googleEmail}
                            />

                            <AccountItem
                                icon={<FacebookIcon className="w-5 h-5" />}
                                label="Facebook"
                                isConnected={!!profile.facebookUsername}
                                displayValue={profile.facebookUsername}
                                isComingSoon={true}
                                onConnect={() => toastManager.add({
                                    type: "info",
                                    title: t("Coming Soon"),
                                    description: t("Facebook connection will be supported soon!")
                                })}
                            />
                        </div>
                    </div>
                </div>
            </main>

            {showEditProfile && (
                <div className="fixed inset-0 z-[100]">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowEditProfile(false)} />
                    <div className="absolute bottom-0 left-0 right-0 flex justify-center px-4 pb-4">
                        <div className="mx-auto w-full max-w-[480px] rounded-3xl border border-white/20 bg-zinc-800/95 backdrop-blur-xl p-6 text-white shadow-2xl">
                            <div className="flex justify-center mb-4">
                                <div className="w-10 h-1 rounded-full bg-white/20" />
                            </div>
                            <button
                                onClick={() => setShowEditProfile(false)}
                                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <X className="w-4 h-4 text-white/60" />
                            </button>

                            <div className="text-center mb-5">
                                <p className="text-sm font-black uppercase tracking-wider">
                                    {t('Edit Profile')}
                                </p>
                            </div>

                            <div className="flex flex-col items-center mb-5">
                                <label className="relative cursor-pointer group">
                                    <Avatar className="w-20 h-20 border-2 border-white/20 group-hover:border-white/40 transition-colors">
                                        <AvatarImage src={editAvatarPreview || undefined} />
                                        <AvatarFallback className="text-2xl font-black bg-white/10">{(editNickname || nickname).slice(0, 1).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Camera className="w-6 h-6 text-white" />
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={handleAvatarSelect}
                                    />
                                </label>
                                <p className="text-[10px] text-white/50 mt-2">{t('Tap to change avatar')}</p>
                                {avatarError && <p className="text-xs text-red-400 mt-1">{avatarError}</p>}
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/60 mb-1.5 block">{t('Nickname')}</label>
                                    <input
                                        type="text"
                                        value={editNickname}
                                        onChange={(e) => { setEditNickname(e.target.value); setEditNicknameError(''); }}
                                        placeholder={t('Enter nickname')}
                                        maxLength={20}
                                        className="w-full h-11 rounded-xl bg-black/30 border border-white/15 px-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/40 transition-colors"
                                        onKeyDown={(e) => e.key === 'Enter' && handleSaveProfile()}
                                    />
                                    {editNicknameError && <p className="text-xs text-red-400 px-1 mt-1">{editNicknameError}</p>}
                                </div>
                                <Button
                                    className="w-full h-11 rounded-xl bg-primary text-white font-bold text-sm"
                                    onClick={handleSaveProfile}
                                    disabled={editSaving || !editNickname.trim()}
                                >
                                    {editSaving ? t('Saving...') : t('Save')}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showEmailDrawer && (
                <div className="fixed inset-0 z-[100]">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setShowEmailDrawer(false); setBindEmail(''); setBindEmailError(''); setBindEmailSent(false); }} />
                    <div className="absolute bottom-0 left-0 right-0 flex justify-center px-4 pb-4">
                        <div className="mx-auto w-full max-w-[480px] rounded-3xl border border-white/20 bg-zinc-800/95 backdrop-blur-xl p-6 text-white shadow-2xl">
                            <div className="flex justify-center mb-4">
                                <div className="w-10 h-1 rounded-full bg-white/20" />
                            </div>
                            <button
                                onClick={() => { setShowEmailDrawer(false); setBindEmail(''); setBindEmailError(''); setBindEmailSent(false); }}
                                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <X className="w-4 h-4 text-white/60" />
                            </button>

                            <div className="text-center mb-5">
                                <Mail className="w-8 h-8 text-white mx-auto mb-3" />
                                <p className="text-sm font-black uppercase tracking-wider mb-2">
                                    {t('Bind Email')}
                                </p>
                                <p className="text-xs text-white/70 leading-relaxed">
                                    {t('bind_email_desc')}
                                </p>
                            </div>

                            {bindEmailSent ? (
                                <div className="text-center py-4">
                                    <p className="text-sm font-bold text-green-400 mb-1">{t('Check your email')}</p>
                                    <p className="text-xs text-white/60">{t('We sent a login link to')} {bindEmail}</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <input
                                        type="email"
                                        value={bindEmail}
                                        onChange={(e) => { setBindEmail(e.target.value); setBindEmailError(''); }}
                                        placeholder={t('Enter your email')}
                                        className="w-full h-11 rounded-xl bg-black/30 border border-white/15 px-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/40 transition-colors"
                                        onKeyDown={(e) => e.key === 'Enter' && handleBindEmail()}
                                    />
                                    {bindEmailError && (
                                        <p className="text-xs text-red-400 px-1">{bindEmailError}</p>
                                    )}
                                    <Button
                                        className="w-full h-11 rounded-xl bg-primary text-white font-bold text-sm"
                                        onClick={handleBindEmail}
                                        disabled={bindEmailSending}
                                    >
                                        {bindEmailSending ? t('Sending...') : t('Send link')}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
