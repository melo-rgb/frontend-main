
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, useSearch } from '@tanstack/react-router';
import { BadgeCheck, EyeOff } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ProjectConfig } from '@/types/project-engine';
import { BlockRenderer } from './blocks/Registry';
import { ProjectBottomNav } from './nav/ProjectBottomNav';
import { GuestDanmaku } from './nav/GuestDanmaku';
import { TopNav } from '@/components/dashboard/TopNav';
import { apiFetch, getAuthToken, redirectToLogin, setPostLoginRedirect } from '@/api/client';
import { useTranslation } from 'react-i18next';
import { normalizeApiLang } from '@/lib/lang';
import { toastManager } from '@/components/ui/toast';
import { ProjectIntroBlock } from './blocks/ProjectIntroBlock';
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { setQuestManifest, resetManifest } from '@/lib/dynamicManifest';


// Mock Config Loader - In real app this might be an API call or localized import
import { anomeOneConfig } from '@/data/projects/anome-one';
import { template1Config } from '@/data/projects/template-1';
import { template2Config } from '@/data/projects/template-2';
import { template3Config } from '@/data/projects/template-3';
import { templateAnomeOneConfig } from '@/data/projects/template-anome-one';
import { ProjectThemeProvider } from '@/context/ProjectThemeContext';
import { parseQuestIdFromSlug } from '@/lib/questSlug';
import { captureQuestSource, getQuestSource, isQuestSourceReported, markQuestSourceReported } from '@/lib/questSource';
import { AnomeOneBackground } from './blocks/anome-one/AnomeOneBackground';
import { shouldForceVietnameseByCode } from '@/lib/forcedLocale';
import { getFacebookPixelId, initFacebookPixel, trackFacebookPageView } from '@/lib/facebookTracking';

const ConfigMap: Record<string, ProjectConfig> = {
    'anome-one': anomeOneConfig,
    'template-1': template1Config,
    'template-2': template2Config,
    'template-3': template3Config,
    'template-anome-one': templateAnomeOneConfig,
};

// Template IDs use static config only (no API calls)
const isTemplateId = (id?: string) => Boolean(id && id.startsWith('template-'));

function getFallbackConfig(questId: string): ProjectConfig {
    return {
        ...anomeOneConfig,
        id: questId,
        title: `Quest ${questId}`,
        subtitle: 'Season',
    };
}


function formatRewardPoints(value: any, unit?: string) {
    if (value === null || value === undefined || value === '') return '-';
    const safeUnit = unit ? ` ${unit}` : '';
    return `+${value}${safeUnit}`;
}

function formatGroupRewardText(rewardAmount: any, rewardDesc: any) {
    const amount = String(rewardAmount ?? '').trim();
    const desc = String(rewardDesc ?? '').trim();
    if (amount && desc) return `${amount} ${desc}`;
    return amount || desc;
}

function buildTaskBlocks(data: any, onTaskSuccess?: () => void, useDescription?: boolean, rootGroupId?: string | number, isGuestView = false) {
    const groupVisuals = [
        {
            titleIcon: '/projects-assets/anome/assets/taskgroup-icon-1.svg',
            groupImage: '/projects-assets/anome/assets/taskgroup-img-1.png',
        },
        {
            titleIcon: '/projects-assets/anome/assets/taskgroup-icon-2.svg',
            groupImage: '/projects-assets/anome/assets/taskgroup-img-2.png',
        },
        {
            titleIcon: '/projects-assets/anome/assets/taskgroup-icon-3.svg',
            groupImage: '/projects-assets/anome/assets/taskgroup-img-3.png',
        },
        {
            titleIcon: '/projects-assets/anome/assets/taskgroup-icon-4.svg',
            groupImage: '/projects-assets/anome/assets/taskgroup-img-4.png',
        },
        {
            titleIcon: '/projects-assets/anome/assets/taskgroup-icon-5.svg',
            groupImage: '/projects-assets/anome/assets/taskgroup-img-5.png',
        },
        {
            titleIcon: '/projects-assets/anome/assets/taskgroup-icon-6.svg',
            groupImage: '/projects-assets/anome/assets/taskgroup-img-6.png',
        },
    ];
    const children = Array.isArray(data?.childrenGroups) ? [...data.childrenGroups] : [];
    children.sort((a: any, b: any) => Number(a?.index ?? Number.MAX_SAFE_INTEGER) - Number(b?.index ?? Number.MAX_SAFE_INTEGER));
    const parentTasks = Array.isArray(data?.tasks) ? data.tasks : [];
    const groups = children.length > 0
        ? [
            ...(parentTasks.length > 0 ? [{ ...data, tasks: parentTasks, __isParent: true }] : []),
            ...children,
        ]
        : [data];

    const showTitle = children.length > 0;
    let visualIndex = -1;
    return groups.map((group: any, idx: number) => {
        const isParentGroup = Boolean(group?.__isParent);
        if (!isParentGroup) visualIndex += 1;
        return ({
        type: 'TaskGroup',
        id: `group-${group?.id || idx}`,
        props: {
            title: showTitle
                ? (group?.__isParent ? (data?.title || data?.name || '') : (group?.title || group?.name || ''))
                : '',
            titleIcon: !isParentGroup ? groupVisuals[visualIndex]?.titleIcon : undefined,
            groupImage: !isParentGroup ? groupVisuals[visualIndex]?.groupImage : undefined,
            guestLoginCta: !isParentGroup && visualIndex === 0 && isGuestView,
            groupRewardAmount: group?.rewardAmount,
            groupRewardDesc: formatGroupRewardText(group?.rewardAmount, group?.rewardDesc),
            ...(onTaskSuccess ? { onTaskSuccess } : {}),
            rootGroupId,
            tasks: (group?.tasks || []).map((task: any) => ({
                id: String(task?.id || ''),
                groupId: task?.groupId,
                code: task?.code,
                title: task?.title || '-',
                reward: useDescription ? (task?.description || '') : formatRewardPoints(task?.rewardPoints, task?.rewardUnit),
                iconUrl: task?.logoUrl || undefined,
                canSubmit: task?.canSubmit,
                userStatus: task?.userStatus,
                failRedirectType: task?.failRedirectType,
                taskType: task?.taskType,
                videoUrl: task?.actionUrl || task?.videoUrl,
                specialPage1: task?.specialPage1,
                specialPage2: task?.specialPage2,
                actionButtonText: task?.actionButtonText,
                actionButtonUrl: task?.actionButtonUrl,
                actionButtonAvailable: task?.actionButtonAvailable,
                verifyType: task?.verifyType,
            }))
        }
    })});
}

function findRewardUnit(data: any): string {
    const children = Array.isArray(data?.childrenGroups) ? data.childrenGroups : [];
    const groups = children.length > 0 ? children : [data];
    for (const group of groups) {
        const tasks = Array.isArray(group?.tasks) ? group.tasks : [];
        for (const task of tasks) {
            if (task?.rewardUnit) return String(task.rewardUnit);
        }
    }
    return '';
}

function parseNumberLike(value: any): number {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    const cleaned = String(value).replace(/[^0-9.]/g, '');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
}

function formatDisplayNumber(value: number): string {
    if (!Number.isFinite(value)) return '0';
    if (Number.isInteger(value)) return String(value);
    return String(Number(value.toFixed(2)));
}

function sumChildrenRewardAmount(data: any): number {
    const children = Array.isArray(data?.childrenGroups) ? data.childrenGroups : [];
    return children.reduce((sum: number, child: any) => {
        return sum + parseNumberLike(child?.rewardAmount);
    }, 0);
}

function getLastOrderedChildGroupName(data: any): string {
    const children = Array.isArray(data?.childrenGroups) ? [...data.childrenGroups] : [];
    if (!children.length) return '';
    children.sort((a: any, b: any) => Number(a?.index ?? Number.MAX_SAFE_INTEGER) - Number(b?.index ?? Number.MAX_SAFE_INTEGER));
    const last = children[children.length - 1];
    return String(last?.name || last?.title || '').trim();
}

function splitDailyTasks(data: any) {
    const dailyTasks: any[] = [];
    const filterTasks = (tasks: any[]) => (tasks || []).filter((task) => {
        if (task?.type === 'DAILY' || task?.taskType === 'DAILY') {
            dailyTasks.push(task);
            return false;
        }
        return true;
    });

    const parentTasks = filterTasks(Array.isArray(data?.tasks) ? data.tasks : []);
    const children = Array.isArray(data?.childrenGroups) ? [...data.childrenGroups] : [];
    children.sort((a: any, b: any) => Number(a?.index ?? Number.MAX_SAFE_INTEGER) - Number(b?.index ?? Number.MAX_SAFE_INTEGER));
    const nextChildren = children.map((child: any) => ({
        ...child,
        tasks: filterTasks(Array.isArray(child?.tasks) ? child.tasks : []),
    }));

    return {
        dailyTasks,
        data: {
            ...data,
            tasks: parentTasks,
            childrenGroups: nextChildren,
        }
    };
}

function GroupInvisibleDialog({ open }: { open: boolean }) {
    const { t } = useTranslation();

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                >
                    <motion.div
                        className="absolute inset-0 bg-black/60 backdrop-blur-md"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />

                    <motion.div
                        className="relative w-full max-w-xs rounded-3xl overflow-hidden"
                        initial={{ opacity: 0, scale: 0.7, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', damping: 20, stiffness: 300, delay: 0.1 }}
                        style={{
                            background: 'linear-gradient(180deg, color-mix(in srgb, var(--pj-primary, #7c3aed) 15%, var(--pj-card-bg, #1f1633)) 0%, var(--pj-card-bg, #1f1633) 100%)',
                            border: '1px solid color-mix(in srgb, var(--pj-primary, #7c3aed) 30%, transparent)',
                        }}
                    >
                        <div className="relative flex flex-col items-center text-center px-6 pt-10 pb-8">
                            <motion.div
                                className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
                                style={{
                                    background: 'color-mix(in srgb, var(--pj-primary, #7c3aed) 20%, transparent)',
                                    boxShadow: '0 8px 32px color-mix(in srgb, var(--pj-primary, #7c3aed) 25%, transparent)',
                                }}
                                initial={{ scale: 0, rotate: -30 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
                            >
                                <EyeOff className="w-10 h-10" strokeWidth={2} style={{ color: 'var(--pj-primary, #7c3aed)' }} />
                            </motion.div>

                            <motion.h2
                                className="text-xl font-bold"
                                style={{ color: 'var(--pj-text, #fff)' }}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                {t('Current task group is not visible to you')}
                            </motion.h2>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export function ProjectRenderer() {
    const { i18n, t } = useTranslation();
    const params = useParams({ strict: false });
    // @ts-ignore - dynamic param
    const code = params.code;
    // @ts-ignore - dynamic param
    const groupId = params.groupId;
    const [taskTemplate, setTaskTemplate] = useState<string | null>(null);
    const routeTemplateKey = groupId ? 'template-2' : (isTemplateId(code) ? code : undefined);
    const templateKey = taskTemplate || routeTemplateKey;
    const parsedQuestId = isTemplateId(code) ? String(code) : parseQuestIdFromSlug(code);
    const apiGroupId = groupId || parsedQuestId;
    const resolvedKey = templateKey || String(apiGroupId || 'anome-one');
    const forceVietnamese = shouldForceVietnameseByCode(String(apiGroupId || code || ''));
    const fbPixelId = getFacebookPixelId(import.meta.env.NEXT_PUBLIC_FB_PIXEL_ID as string | undefined);

    // Use URL query param or state? State is easier for now, but URL is better for sharability.
    // Let's stick to state for simplicity as per requirements, defaulting to 'home'.
    const navigate = useNavigate();
    const search = useSearch({ strict: false });
    // @ts-ignore
    const activeTab = search.tab || 'home';
    const isAuthed = Boolean(getAuthToken());

    const scrollContainerRef = useRef<HTMLElement | null>(null);
    const [scrollContainerEl, setScrollContainerEl] = useState<HTMLElement | null>(null);

    const scrollToTop = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
            return;
        }
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    };

    const handleTabChange = (tabId: string) => {
        navigate({
            to: '.',
            search: { tab: tabId },
            replace: true
        }).then(() => {
            scrollToTop();
        }).catch(() => { });
    };

    const [remoteConfig, setRemoteConfig] = useState<ProjectConfig | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const initialLoadRef = useRef(true);
    const [isMeLoading, setIsMeLoading] = useState<boolean>(false);
    const [invitePending, setInvitePending] = useState<number>(0);
    const [isXBound, setIsXBound] = useState<boolean>(false);
    const [isTelegramBound, setIsTelegramBound] = useState<boolean>(false);
    const [isDiscordBound, setIsDiscordBound] = useState<boolean>(false);
    const [reloadNonce, setReloadNonce] = useState<number>(0);
    const [groupInvisibleDialogOpen, setGroupInvisibleDialogOpen] = useState<boolean>(false);
    const inviteStateGroupRef = useRef<string>('');
    const apiLang = normalizeApiLang(i18n.resolvedLanguage || i18n.language);

    useEffect(() => {
        initFacebookPixel(fbPixelId);
        trackFacebookPageView();
    }, [fbPixelId, apiGroupId]);

    useEffect(() => {
        if (!forceVietnamese) return;
        const currentLang = i18n.resolvedLanguage || i18n.language;
        if (currentLang?.startsWith('vi')) return;
        void i18n.changeLanguage('vi');
    }, [forceVietnamese, i18n]);

    useEffect(() => {
        scrollToTop();
    }, [activeTab]);


    useEffect(() => {
        setTaskTemplate(null);
    }, [apiGroupId]);

    useEffect(() => {
        if (!apiGroupId) return;
        captureQuestSource(String(apiGroupId));
    }, [apiGroupId]);

    const startBindX = async () => {
        setPostLoginRedirect(`${window.location.pathname}${window.location.search}${window.location.hash}`);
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

    const reloadTaskGroup = () => {
        setReloadNonce(Date.now());
    };

    useEffect(() => {
        if (typeof window === 'undefined') return;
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
        const w = window as any;
        const sync = () => {
            setInvitePending(Number(w.__invitePopupPending || 0));
        };
        sync();
        const handler = (event: Event) => {
            const detail = (event as CustomEvent).detail as { pending?: number };
            if (detail && typeof detail.pending === 'number') {
                setInvitePending(detail.pending);
                return;
            }
            sync();
        };
        window.addEventListener('invite-popup-progress', handler);
        return () => window.removeEventListener('invite-popup-progress', handler);
    }, []);

    useEffect(() => {
        if (!apiGroupId) return;
        // Template mode: use static config directly, no API calls
        if (isTemplateId(routeTemplateKey) && !groupId) {
            const tplConfig = routeTemplateKey ? ConfigMap[routeTemplateKey] : undefined;
            if (tplConfig) {
                setRemoteConfig(tplConfig);
            }
            setIsLoading(false);
            initialLoadRef.current = false;
            return;
        }

        const token = getAuthToken();
        const isAuthed = Boolean(token);
        if (typeof window !== 'undefined') {
            const currentGroupKey = String(apiGroupId);
            if (isAuthed && inviteStateGroupRef.current !== currentGroupKey) {
                inviteStateGroupRef.current = currentGroupKey;
                (window as any).__invitePrompted = false;
                (window as any).__invitePopupPending = 0;
                (window as any).__invitePopupTotal = 0;
                (window as any).__invitePopupDone = 0;
                window.dispatchEvent(new CustomEvent('invite-popup-progress', {
                    detail: { pending: 0, total: 0, done: 0 }
                }));
            }
        }

        let cancelled = false;
        if (initialLoadRef.current) {
            setIsLoading(true);
        }
        if (!isAuthed) {
            setIsXBound(false);
            setIsTelegramBound(false);
            setIsMeLoading(false);
            if (typeof window !== 'undefined') {
                (window as any).__isMeLoading = false;
            }
        }
        const requestUrl = `${isAuthed ? '/users' : '/public'}/task-groups/groups/code/${apiGroupId}?lang=${encodeURIComponent(apiLang)}`;
        apiFetch<{ data?: any }>(requestUrl)
            .then((res) => {
                if (cancelled) return;
                (window as any).__taskGroupResponse = res;
                const businessCode = String((res as any)?.code ?? '');
                if (businessCode === '403024') {
                    setGroupInvisibleDialogOpen(true);
                    setIsLoading(false);
                    initialLoadRef.current = false;
                    return;
                }
                setGroupInvisibleDialogOpen(false);
                const data = res?.data || {};
                const rootGroupId = data?.id ?? apiGroupId;
                const sourcePayload = getQuestSource(String(apiGroupId)) || getQuestSource(String(rootGroupId));
                const alreadyReported = rootGroupId ? isQuestSourceReported(rootGroupId) : false;
                if (isAuthed && rootGroupId && sourcePayload && !alreadyReported) {
                    void apiFetch<{ code?: string | number }>(`/users/task-groups/source-report`, {
                        method: 'POST',
                        body: JSON.stringify({
                            rootGroupId,
                            sourceJson: JSON.stringify(sourcePayload),
                        }),
                    })
                        .then((reportRes) => {
                            const reportCode = String(reportRes?.code ?? '');
                            if (!reportCode || reportCode === '0') {
                                markQuestSourceReported(rootGroupId);
                            }
                        })
                        .catch(() => {});
                }
                const apiTemplate = typeof data?.taskTemplate === 'string' ? data.taskTemplate.trim() : '';
                if (apiTemplate) {
                    setTaskTemplate(apiTemplate);
                }
                const resolvedTemplateKey = apiTemplate || routeTemplateKey || resolvedKey;
                const showUnlockedPanel = resolvedTemplateKey !== 'template-1';
                const base = (resolvedTemplateKey ? ConfigMap[resolvedTemplateKey] : undefined) || getFallbackConfig(resolvedKey);
                if (resolvedTemplateKey === 'template-2') {
                    const { dailyTasks, data: filteredData } = splitDailyTasks(data);
                    const rawTemplateBlocks = buildTaskBlocks(filteredData, reloadTaskGroup, true, rootGroupId, !isAuthed);
                    const allGroupsDone = rawTemplateBlocks.length > 0 && rawTemplateBlocks.every((b: any) => {
                        const tasks = b.props?.tasks || [];
                        return tasks.length > 0 && tasks.every((t: any) => t.status === 'done' || t.userStatus === 'COMPLETED');
                    });
                    const templateTaskBlocks = rawTemplateBlocks.map((block: any) => ({
                        ...block,
                        props: {
                            ...block.props,
                            isXBound,
                            onBindX: startBindX,
                            onSurveySuccess: reloadTaskGroup,
                            isTelegramBound,
                            isDiscordBound,
                            meLoading: isMeLoading,
                            guestLoginCta: !isAuthed,
                            allGroupsCompleted: allGroupsDone,
                        },
                    }));
                    const unit = findRewardUnit(data);
                    const completedReward = parseNumberLike(data.completedReward ?? data.rewardReceived);
                    const totalReward = parseNumberLike(data.totalReward ?? data.rewardAmount);
                    const percent = totalReward > 0 ? (completedReward / totalReward) * 100 : 0;
                    const remainingReward = Math.max(totalReward - sumChildrenRewardAmount(data), 0);
                    const lastGroupName = getLastOrderedChildGroupName(data);
                    const unlockTitle = t('Finish {{name}}', { name: lastGroupName || 'ANOME Star Task' });
                    const displayUnit = String(data?.rewardDesc || unit || '').trim();
                    const unlockedBalance = String(completedReward);
                    const unlockedTotal = displayUnit ? `${totalReward} ${displayUnit}` : String(totalReward);
                    const dailyTaskItems = dailyTasks.map((task: any) => ({
                        id: String(task?.id || ''),
                        groupId: task?.groupId,
                        code: task?.code,
                        title: task?.title || '-',
                        reward: task?.description || '',
                        iconUrl: task?.logoUrl || undefined,
                        canSubmit: task?.canSubmit,
                        userStatus: task?.userStatus,
                        failRedirectType: task?.failRedirectType,
                        taskType: task?.taskType,
                        videoUrl: task?.actionUrl || task?.videoUrl,
                        specialPage1: task?.specialPage1,
                        specialPage2: task?.specialPage2,
                        actionButtonText: task?.actionButtonText,
                        actionButtonUrl: task?.actionButtonUrl,
                        actionButtonAvailable: task?.actionButtonAvailable,
                        verifyType: task?.verifyType,
                    }));
                    const inviteInfo = data?.inviteInfo || {};
                    const invitees = Array.isArray(inviteInfo?.invitees) ? inviteInfo.invitees : [];
                    const formatInviteDate = (value: any) => {
                        if (!value) return '';
                        const raw = String(value);
                        return raw.includes('T') ? raw.split('T')[0] : raw;
                    };
                    const frensFriends = invitees.map((invitee: any, idx: number) => ({
                        id: String(invitee?.userId ?? idx),
                        name: invitee?.nickname || '',
                        joinTime: formatInviteDate(invitee?.invitedAt),
                        reward: invitee?.rewardPoints !== undefined && invitee?.rewardPoints !== null ? `+${invitee.rewardPoints}` : '',
                    }));
                    const templateReferralProps =
                        base.layouts?.frens?.find(b => b.type === 'AO_ReferralList' || b.type === 'ReferralList')?.props || {};
                    const frensLayout: ProjectConfig['layout'] = [
                        {
                            type: 'AO_StatsRow',
                            id: 'frens-stats',
                            props: {
                                    stats: [
                                    { label: 'Total Rewards', value: String(inviteInfo?.rewardTotal ?? '0'), icon: 'wallet', iconUrl: '/projects-assets/anome/assets/frens-icon-validinvites.png' },
                                    { label: 'Frens Joined', value: String(inviteInfo?.inviteCount ?? '0'), icon: 'users', iconUrl: '/projects-assets/anome/assets/frens-icon-invitedfriends.png' },
                                ]
                            }
                        },
                        {
                            type: 'AO_Invite',
                            id: 'frens-invite',
                            props: {
                                title: t('Invite & Earn'),
                                description: t('Get rewards for every fren who joins!'),
                                referralCode: inviteInfo?.inviteCode || inviteInfo?.inviteLink || '',
                                inviteName: data?.name || data?.title || base.title,
                                inviteGroupCode: data?.code || data?.id || apiGroupId,
                                buttonText: t('Invite Friends')
                            }
                        },
                        {
                            type: 'AO_ReferralList',
                            id: 'frens-list',
                            props: {
                                ...templateReferralProps,
                                title: templateReferralProps.title || t('Frens Rewards'),
                                claimButtonText: templateReferralProps.claimButtonText || 'CLAIM REWARDS',
                                friends: frensFriends
                            }
                        },
                        {
                            type: 'AO_Spacer',
                            id: 'frens-spacer',
                            props: { height: 100 }
                        }
                    ];

                    const mapped: ProjectConfig = {
                        ...base,
                        // Internal marker for view-specific switches (e.g. template-only UI differences)
                        ...( { __resolvedTemplateKey: resolvedTemplateKey } as any ),
                        title: data.title || base.title,
                        subtitle: data.subtitle || base.subtitle,
                        logo: data.logoUrl || base.logo,
                        layouts: {
                            ...base.layouts,
                            frens: frensLayout,
                        },
                        layout: (() => {
                            let injectedTaskGroup = false;
                            return base.layout.flatMap((block) => {
                            if ((block.type === 'Hero' || block.type === 'AO_Hero') && block.id === 'hero-1') {
                                return {
                                    ...block,
                                    props: {
                                        ...block.props,
                                        subtitle: data.rewardTitleSmall || block.props.subtitle,
                                        title: data.rewardTitle || block.props.title,
                                        highlightText: data.rewardAmount || block.props.highlightText,
                                        description: data.rewardDesc || block.props.description,
                                        showUnlockedPanel,
                                        unlockedBalance,
                                        unlockedTotal,
                                        unlockedPercent: percent,
                                    },
                                };
                            }
                            if (block.type === 'DailyCheckIn' || block.type === 'AO_DailyCheckIn') {
                                return {
                                    ...block,
                                    props: {
                                        ...block.props,
                                        taskItems: dailyTaskItems,
                                        rootGroupId,
                                        onTaskSuccess: reloadTaskGroup,
                                        onSurveySuccess: reloadTaskGroup,
                                        isXBound,
                                        onBindX: startBindX,
                                        isTelegramBound,
                                        isDiscordBound,
                                        meLoading: isMeLoading,
                                        guestLoginCta: !isAuthed,
                                        drawerStyle: base.theme.drawerStyle,
                                    },
                                };
                            }
                            if (block.type === 'TaskGroup' || block.type === 'AO_TaskGroup') {
                                if (injectedTaskGroup) return [];
                                injectedTaskGroup = true;
                                return templateTaskBlocks;
                            }
                            if (block.type === 'Unlock' || block.type === 'AO_Unlock') {
                                return {
                                    ...block,
                                    props: {
                                        ...block.props,
                                        title: unlockTitle,
                                        message:
                                            block.type === 'AO_Unlock'
                                                ? t('to unlock more tasks and earn rewards')
                                                : t('to Unlock {{amount}} {{unit}}', { amount: formatDisplayNumber(remainingReward), unit: 'USD' }),
                                        progress: percent,
                                    },
                                };
                            }
                            return block;
                            });
                        })(),
                    };
                    setRemoteConfig(mapped);
                    setIsLoading(false);
                    initialLoadRef.current = false;
                    return;
                }
                const hasDailyCheckInBlock = Array.isArray(base.layout) && base.layout.some((b: any) => b.type === 'DailyCheckIn' || b.type === 'AO_DailyCheckIn');
                const split = hasDailyCheckInBlock ? splitDailyTasks(data) : { dailyTasks: [], data };
                const dailyTasks = split.dailyTasks;
                const filteredData = split.data;
                const rawBlocks = buildTaskBlocks(filteredData, reloadTaskGroup, true, rootGroupId, !isAuthed);
                const allGroupsDone = rawBlocks.length > 0 && rawBlocks.every((b: any) => {
                    const tasks = b.props?.tasks || [];
                    return tasks.length > 0 && tasks.every((t: any) => t.status === 'done' || t.userStatus === 'COMPLETED');
                });
                const taskBlocks = rawBlocks.map((block: any) => ({
                    ...block,
                    props: {
                        ...block.props,
                        isXBound,
                        onBindX: startBindX,
                        onSurveySuccess: reloadTaskGroup,
                        isTelegramBound,
                        isDiscordBound,
                        meLoading: isMeLoading,
                        guestLoginCta: !isAuthed,
                        collapsible: resolvedTemplateKey === 'template-3' || resolvedTemplateKey === 'template-anome-one',
                        showGroupRewardCard: resolvedTemplateKey === 'template-3' || resolvedTemplateKey === 'template-anome-one',
                        allGroupsCompleted: allGroupsDone,
                    },
                }));
                const unit = findRewardUnit(data);
                const completedReward = parseNumberLike(data.completedReward ?? data.rewardReceived);
                const totalReward = parseNumberLike(data.totalReward ?? data.rewardAmount);
                const percent = totalReward > 0 ? (completedReward / totalReward) * 100 : 0;
                const remainingReward = Math.max(totalReward - sumChildrenRewardAmount(data), 0);
                const lastGroupName = getLastOrderedChildGroupName(data);
                const unlockTitle = t('Finish {{name}}', { name: lastGroupName || 'ANOME Star Task' });
                const displayUnit = String(data?.rewardDesc || unit || '').trim();
                const unlockedBalance = String(completedReward);
                const unlockedTotal = displayUnit ? `${totalReward} ${displayUnit}` : String(totalReward);
                const inviteInfo = data?.inviteInfo || {};
                const invitees = Array.isArray(inviteInfo?.invitees) ? inviteInfo.invitees : [];
                const formatInviteDate = (value: any) => {
                    if (!value) return '';
                    const raw = String(value);
                    return raw.includes('T') ? raw.split('T')[0] : raw;
                };
                const frensFriends = invitees.map((invitee: any, idx: number) => ({
                    id: String(invitee?.userId ?? idx),
                    name: invitee?.nickname || '',
                    joinTime: formatInviteDate(invitee?.invitedAt),
                    reward: invitee?.rewardPoints !== undefined && invitee?.rewardPoints !== null ? `+${invitee.rewardPoints}` : '',
                }));
                const invitedCount = inviteInfo?.inviteCount || 0;
                const completedCount = invitees.filter((i: any) => (i?.rewardPoints || 0) > 0).length;
                const dailyTaskItems = dailyTasks.map((task: any) => ({
                    id: String(task?.id || ''),
                    groupId: task?.groupId,
                    code: task?.code,
                    title: task?.title || '-',
                    reward: task?.description || '',
                    iconUrl: task?.logoUrl || undefined,
                    canSubmit: task?.canSubmit,
                    userStatus: task?.userStatus,
                    failRedirectType: task?.failRedirectType,
                    taskType: task?.taskType,
                    videoUrl: task?.actionUrl || task?.videoUrl,
                    specialPage1: task?.specialPage1,
                    specialPage2: task?.specialPage2,
                    actionButtonText: task?.actionButtonText,
                    actionButtonUrl: task?.actionButtonUrl,
                    actionButtonAvailable: task?.actionButtonAvailable,
                    verifyType: task?.verifyType,
                }));

                const templateReferralProps =
                    base.layouts?.frens?.find(b => b.type === 'AO_ReferralList' || b.type === 'ReferralList')?.props || {};
                const frensLayout: ProjectConfig['layout'] = [
                    {
                        type: 'AO_StatsRow',
                        id: 'frens-stats',
                        props: {
                            stats: [
                                { label: 'valid_invites', value: String(completedCount), icon: 'check-circle', iconUrl: '/projects-assets/anome/assets/frens-icon-validinvites.png' },
                                { label: 'Invited Friends', value: String(invitedCount), icon: 'users', iconUrl: '/projects-assets/anome/assets/frens-icon-invitedfriends.png' },
                            ]
                        }
                    },
                    {
                        type: 'AO_Invite',
                        id: 'frens-invite',
                        props: {
                            title: t('Invite & Earn'),
                            description: t('Get rewards for every fren who joins!'),
                            referralCode: inviteInfo?.inviteCode || inviteInfo?.inviteLink || '',
                            inviteName: data?.name || data?.title || base.title,
                            inviteGroupCode: data?.code || data?.id || apiGroupId,
                            buttonText: t('Invite Friends')
                        }
                    },
                    {
                        type: 'AO_ReferralList',
                        id: 'frens-list',
                        props: {
                            ...templateReferralProps,
                            title: templateReferralProps.title || t('Frens Rewards'),
                            claimButtonText: templateReferralProps.claimButtonText || 'CLAIM REWARDS',
                            friends: frensFriends
                        }
                    },
                    {
                        type: 'AO_Spacer',
                        id: 'frens-spacer',
                        props: { height: 100 }
                    }
                ];
                const heroButtons =
                    (base.layout.find((b: any) => b.type === 'Hero' && b.id === 'hero-1') as any)?.props?.buttons || [
                        { label: t('Claim Rewards'), action: 'claim', variant: 'primary' },
                        { label: t('Invite Friends'), action: 'invite', variant: 'secondary' },
                    ];
                const mapped: ProjectConfig = {
                    ...base,
                    // Internal marker for view-specific switches (e.g. template-only UI differences)
                    ...( { __resolvedTemplateKey: resolvedTemplateKey } as any ),
                    id: String(data.id || apiGroupId),
                    title: data.title || data.name || base.title,
                    subtitle: data.subtitle || base.subtitle,
                    logo: data.logoUrl || base.logo,
                    layouts: {
                        ...base.layouts,
                        frens: frensLayout,
                    },
                    layout: (() => {
                        let injectedTaskGroup = false;
                        return base.layout.flatMap((block: any) => {
                        if ((block.type === 'Hero' || block.type === 'AO_Hero') && block.id === 'hero-1') {
                            return {
                                ...block,
                                props: {
                                    ...block.props,
                                    subtitle: data.rewardTitleSmall || block.props.subtitle || 'Welcome Bonus',
                                    title: data.rewardTitle || data.title || block.props.title || base.title,
                                    highlightText: data.rewardAmount || block.props.highlightText || '',
                                    description: data.rewardDesc || block.props.description || '',
                                    buttons: heroButtons,
                                    showUnlockedPanel,
                                    unlockedBalance,
                                    unlockedTotal,
                                    unlockedPercent: percent,
                                },
                            };
                        }
                        if (block.type === 'TaskGroup' || block.type === 'AO_TaskGroup') {
                            if (injectedTaskGroup) return [];
                            injectedTaskGroup = true;
                            return taskBlocks.map((tb: any) => ({ ...tb, type: block.type }));
                        }
                        if (block.type === 'DailyCheckIn' || block.type === 'AO_DailyCheckIn') {
                            return {
                                ...block,
                                props: {
                                    ...block.props,
                                    taskItems: dailyTaskItems,
                                    rootGroupId,
                                    onTaskSuccess: reloadTaskGroup,
                                    onSurveySuccess: reloadTaskGroup,
                                    isXBound,
                                    onBindX: startBindX,
                                    isTelegramBound,
                                    isDiscordBound,
                                    meLoading: isMeLoading,
                                    guestLoginCta: !isAuthed,
                                    drawerStyle: base.theme.drawerStyle,
                                },
                            };
                        }
                        if (block.type === 'Unlock' || block.type === 'AO_Unlock') {
                            return {
                                ...block,
                                props: {
                                    ...block.props,
                                    title: unlockTitle,
                                    message:
                                        block.type === 'AO_Unlock'
                                            ? t('to unlock more tasks and earn rewards')
                                            : t('to Unlock {{amount}} {{unit}}', { amount: formatDisplayNumber(remainingReward), unit: 'USD' }),
                                    progress: percent,
                                },
                            };
                        }
                        return block;
                        });
                    })(),
                };
                setRemoteConfig(mapped);
                setIsLoading(false);
                initialLoadRef.current = false;
            })
            .catch((err) => {
                const message = String((err as { message?: string }).message || "");
                if (isAuthed && message.includes("403")) {
                    redirectToLogin();
                    return;
                }
                // keep fallback
                setIsLoading(false);
                initialLoadRef.current = false;
            });

        if (!isAuthed) {
            return () => {
                cancelled = true;
            };
        }

        setIsMeLoading(true);
        if (typeof window !== 'undefined') {
            (window as any).__isMeLoading = true;
        }
        apiFetch<{ data?: { xUserId?: string; xUsername?: string; bindX?: boolean; telegramId?: string; telegramName?: string; bindTelegram?: boolean; discordUserId?: string; discordUsername?: string; bindDiscord?: boolean } } | { xUserId?: string; xUsername?: string; bindX?: boolean; telegramId?: string; telegramName?: string; bindTelegram?: boolean; discordUserId?: string; discordUsername?: string; bindDiscord?: boolean }>('/users/me')
            .then((res) => {
                if (cancelled) return;
                const payload = (res as any)?.data && typeof (res as any).data === 'object'
                    ? (res as any).data
                    : (res as any);
                const bound = Boolean(payload?.xUserId || payload?.xUsername || payload?.bindX);
                setIsXBound(bound);
                const tgBound = Boolean(
                    payload?.bindTelegram ||
                    (payload?.telegramId && String(payload.telegramId).trim().length > 0) ||
                    (payload?.telegramName && String(payload.telegramName).trim().length > 0)
                );
                const discordBound = Boolean(
                    payload?.bindDiscord ||
                    (payload?.discordUserId && String(payload.discordUserId).trim().length > 0) ||
                    (payload?.discordUsername && String(payload.discordUsername).trim().length > 0)
                );
                if (typeof window !== 'undefined') {
                    (window as any).__lastMeDebug = {
                        rawResponse: res,
                        payload,
                        computedXBound: bound,
                        computedTelegramBound: tgBound,
                        computedDiscordBound: discordBound,
                        at: new Date().toISOString(),
                    };
                }
                setIsTelegramBound(tgBound);
                setIsDiscordBound(discordBound);
            })
            .catch((err) => {
                const message = String((err as { message?: string }).message || "");
                if (message.includes("403")) {
                    redirectToLogin();
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsMeLoading(false);
                    if (typeof window !== 'undefined') {
                        (window as any).__isMeLoading = false;
                    }
                }
            });

        return () => {
            cancelled = true;
        };
    }, [apiGroupId, reloadNonce, apiLang]);

    useEffect(() => {
        setRemoteConfig((prev) => {
            if (!prev) return prev;
            const nextLayout = prev.layout.map((block) => {
                if (block.type === 'TaskGroup' || block.type === 'AO_TaskGroup') {
                    return {
                        ...block,
                        props: {
                            ...block.props,
                            isXBound,
                            onBindX: startBindX,
                            isTelegramBound,
                            isDiscordBound,
                            meLoading: isMeLoading,
                            guestLoginCta: !getAuthToken(),
                        },
                    };
                }
                if (block.type === 'DailyCheckIn' || block.type === 'AO_DailyCheckIn') {
                    return {
                        ...block,
                        props: {
                            ...block.props,
                            isXBound,
                            onBindX: startBindX,
                            isTelegramBound,
                            isDiscordBound,
                            meLoading: isMeLoading,
                        },
                    };
                }
                return block;
            });
            return { ...prev, layout: nextLayout };
        });
    }, [isXBound, isTelegramBound, isDiscordBound, isMeLoading]);

    const config = useMemo(() => {
        if (!apiGroupId) return null;
        return remoteConfig || (templateKey ? ConfigMap[templateKey] : undefined) || getFallbackConfig(resolvedKey);
    }, [apiGroupId, templateKey, resolvedKey, remoteConfig]);

    useEffect(() => {
        if (!config?.theme?.mode) return;
        const mode = config.theme.mode;
        if (mode === 'dark') {
            document.body.classList.add('dark');
            document.body.classList.remove('light');
        } else if (mode === 'light') {
            document.body.classList.add('light');
            document.body.classList.remove('dark');
        } else {
            document.body.classList.remove('dark', 'light');
        }
        return () => {
            document.body.classList.remove('dark', 'light');
        };
    }, [config?.theme?.mode]);

    useEffect(() => {
        if (typeof document === 'undefined' || !config) return;
        const titleText = config?.metadata?.title || config?.title || 'Quest Platform';
        const finalTitle = `${titleText} | Level Up`;
        if (document.title === "" || document.title.includes("localhost") || document.title.includes("://")) {
            document.title = finalTitle;
        }
    }, [config, apiGroupId, templateKey]);

    useEffect(() => {
        if (!config) return;
        const questName = config?.title || config?.metadata?.title || '';
        const questPath = window.location.pathname;
        if (questName && questPath.startsWith('/quest/')) {
            setQuestManifest(questName, questPath);
        }
        return () => { resetManifest(); };
    }, [config]);

    const isTemplate1View = config ? (config.id === 'template-1' || (config as any).__resolvedTemplateKey === 'template-1') : false;
    const hasAoBlocks =
        Array.isArray(config?.layout) && config.layout.some((block: any) => typeof block?.type === 'string' && block.type.startsWith('AO_'));
    const isAnomeOneView =
        config
            ? (
                config.id === 'template-anome-one' ||
                (config as any).__resolvedTemplateKey === 'template-anome-one' ||
                ((config as any).__resolvedTemplateKey === 'template-3' && hasAoBlocks)
            )
            : false;

    useEffect(() => {
        if (!isAnomeOneView || typeof document === 'undefined') return;
        const html = document.documentElement;
        const body = document.body;
        const prevHtmlOverflow = html.style.overflow;
        const prevBodyOverflow = body.style.overflow;
        const prevBodyOverscroll = body.style.overscrollBehaviorY;

        html.style.overflow = 'hidden';
        body.style.overflow = 'hidden';
        body.style.overscrollBehaviorY = 'none';

        return () => {
            html.style.overflow = prevHtmlOverflow;
            body.style.overflow = prevBodyOverflow;
            body.style.overscrollBehaviorY = prevBodyOverscroll;
        };
    }, [isAnomeOneView]);

    if (isLoading) {
        return (
                <div className="min-h-screen pb-32 overflow-x-hidden transition-colors duration-500" style={{ backgroundColor: 'var(--pj-background)' }}>
                {(isLoading || isMeLoading || invitePending > 0) && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent">
                        <div className="flex flex-col items-center gap-3">
                            <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                            <span className="text-xs font-bold uppercase tracking-widest text-white/80">{t('Loading')}</span>
                        </div>
                    </div>
                )}
                <div className="fixed inset-0 z-0 pointer-events-none opacity-50" />
                <TopNav
                    theme="dark"
                    logoSrc="/icon-512.png"
                    hideLanguageSwitcher={forceVietnamese}
                    className="!fixed top-0 left-0 right-0 z-50 px-6 pt-4 pb-2 transition-colors duration-300 text-white [&_svg]:text-white"
                />
                <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen pt-20"></main>
                <GroupInvisibleDialog open={groupInvisibleDialogOpen} />
            </div>
        );
    }

    if (groupInvisibleDialogOpen) {
        return (
            <div
                className="min-h-screen pb-32 overflow-x-hidden transition-colors duration-500"
                style={{ backgroundColor: 'var(--pj-background, #120e1f)' }}
            >
                <TopNav
                    theme="dark"
                    logoSrc="/icon-512.png"
                    hideLanguageSwitcher={forceVietnamese}
                    className="!fixed top-0 left-0 right-0 z-50 px-6 pt-4 pb-2 transition-colors duration-300 text-white [&_svg]:text-white"
                />
                <GroupInvisibleDialog open={true} />
            </div>
        );
    }

    if (!config) {
        return <div className="text-center pt-20">{t('Project not found')}</div>;
    }

    // Convert config theme to CSS Variables
    const cssVars = {
        '--pj-background': config.theme.colors.background,
        '--pj-primary': config.theme.colors.primary,
        '--pj-secondary': config.theme.colors.secondary,
        '--pj-card-bg': config.theme.colors.cardBg,
        '--pj-text': config.theme.colors.text,
        '--pj-text-muted': config.theme.colors.textMuted,
        '--pj-accent': config.theme.colors.accent || config.theme.colors.primary,
        '--pj-radius-card': config.theme.radius?.card || '1rem',
        '--pj-radius-button': config.theme.radius?.button || '9999px',
        // Font Family Fallbacks if not loaded
        '--pj-font-heading': config.theme.fonts?.heading || 'Unbounded, sans-serif',

        // Button Variables
        '--pj-btn-radius': config.theme.buttons?.radius || config.theme.radius?.button || '9999px',
        '--pj-btn-primary-bg': config.theme.buttons?.variants?.primary?.backgroundColor || config.theme.colors.primary,
        '--pj-btn-primary-text': config.theme.buttons?.variants?.primary?.textColor || '#ffffff',
        '--pj-btn-secondary-bg': config.theme.buttons?.variants?.secondary?.backgroundColor || config.theme.colors.secondary,
        '--pj-btn-secondary-text': config.theme.buttons?.variants?.secondary?.textColor || '#ffffff',
        '--pj-btn-outline-bg': config.theme.buttons?.variants?.outline?.backgroundColor || 'transparent',
        '--pj-btn-outline-text': config.theme.buttons?.variants?.outline?.textColor || '#ffffff',
        '--pj-btn-outline-border': config.theme.buttons?.variants?.outline?.borderColor || 'rgba(255,255,255,0.1)',
    } as React.CSSProperties;

    return (
        <>
            <title>{`${config.metadata?.title || config.title || 'Quest Platform'} | Level Up`}</title>
            <div
                className={`${isAnomeOneView ? 'relative' : ''} min-h-screen pb-32 overflow-x-hidden transition-colors duration-500`}
                style={{
                    touchAction: isAnomeOneView ? 'pan-y' : undefined,
                    WebkitOverflowScrolling: isAnomeOneView ? 'touch' : undefined,
                    backgroundColor: 'var(--pj-background)',
                    fontFamily: 'var(--pj-font-heading)',
                    ...cssVars
                }}
            >
            {(isLoading || isMeLoading || invitePending > 0) && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                        <span className="text-xs font-bold uppercase tracking-widest text-white/80">{t('Loading')}</span>
                    </div>
                </div>
            )}
            <ProjectThemeProvider variables={cssVars}>
                {/* Background - Optional override or generic */}
                {isAnomeOneView ? (
                    <AnomeOneBackground />
                ) : (
                    <div className="fixed inset-0 z-0 pointer-events-none opacity-50">
                        {/* Can add a custom background image if props exist in config */}
                    </div>
                )}

                {/* Top Nav - Independent Fixed */}
                <TopNav
                    theme={config.topNavMode}
                    logoSrc="/icon-512.png"
                    projectLogo={isTemplate1View ? undefined : config.logo}
                    enableLogoBox={true}
                    scrollContainer={isAnomeOneView ? scrollContainerEl : null}
                    hideLanguageSwitcher={forceVietnamese}
                    className={`!fixed top-0 left-0 right-0 z-50 px-6 pt-4 pb-2 transition-colors duration-300 ${config.topNavMode === 'dark' ? 'text-white [&_svg]:text-white' : ''}`}
                />

                <main
                    ref={isAnomeOneView ? (node) => { scrollContainerRef.current = node; setScrollContainerEl(node); } : undefined}
                    className={`relative z-10 w-full max-w-[480px] mx-auto pt-20 ${isAnomeOneView ? 'h-[100dvh] overflow-y-auto overflow-x-hidden overscroll-y-contain pb-32' : 'min-h-screen'}`}
                    style={isAnomeOneView ? { WebkitOverflowScrolling: 'touch' } : undefined}
                >

                    {/* Campaign Header - Home Only */}
                    {activeTab === 'home' ? (
                        <div className={`px-6 flex flex-col items-start gap-4 ${isAnomeOneView ? 'pb-2 mb-2' : 'pb-6 mb-6 border-b border-[color:var(--pj-text-muted)]/20'}`}>
                            {/* Logo Capsule */}
                            {config.logo && !isTemplate1View && (
                                <a href="https://anome.xyz" target="_blank" rel="noopener noreferrer">
                                    <div className="px-3 py-1.5 rounded-full border shadow-sm flex items-center justify-center gap-2 bg-[var(--pj-card-bg)] border-[color:var(--pj-text-muted)]/20">
                                        <img src={config.logo} alt="Project Logo" className="h-4 w-auto object-contain" />
                                        <BadgeCheck className="w-3.5 h-3.5 text-blue-400" />
                                    </div>
                                </a>
                            )}

                            {/* Campaign Title Group */}
                            <div>
                                <h1 className="text-3xl font-black font-unbounded text-[var(--pj-text)] tracking-tight uppercase leading-none mb-1">
                                    {config.title}
                                </h1>
                                {config.subtitle && (
                                    <h3 className="text-sm font-bold font-unbounded text-[var(--pj-text-muted)] tracking-widest uppercase">
                                        {config.subtitle}
                                    </h3>
                                )}
                                {config.projectIntro && (
                                    <ProjectIntroBlock {...config.projectIntro} />
                                )}
                            </div>
                        </div>
                    ) : (
                        /* Sub-page Title (e.g. Frens) */
                        <div className="px-6 pb-4 pt-2 mb-2">
                            <h2 className={`font-bold text-[var(--pj-text)] tracking-wide uppercase ${isAnomeOneView ? 'text-[32px] font-[Montserrat]' : 'text-xl font-unbounded'}`}>
                                {activeTab === 'home' ? t('Home') : t(config.bottomNav.customTabs?.find((tab: { id: string; label?: string }) => tab.id === activeTab)?.label || activeTab)}
                            </h2>
                        </div>
                    )}

                    {/* Determine Layout based on Active Tab */}
                    {(config.layouts?.[activeTab] || config.layout).map((block: any) => {
                        if (block.type === 'Hero' || block.type === 'AO_Hero') {
                            const propsWithFlags = {
                                ...block.props,
                                disableActions: isTemplate1View,
                            };
                            return <BlockRenderer key={block.id} block={{ ...block, props: propsWithFlags }} />;
                        }
                        if (block.type === 'TaskGroup' || block.type === 'AO_TaskGroup') {
                            // Inject drawerStyle from theme
                            const propsWithTheme = {
                                ...block.props,
                                drawerStyle: config.theme.drawerStyle,
                            };
                            return <BlockRenderer key={block.id} block={{ ...block, props: propsWithTheme }} />;
                        }
                        return <BlockRenderer key={block.id} block={block} />
                    })}
                </main>

            {!isAuthed && <GuestDanmaku apiGroupId={String(apiGroupId || '')} apiLang={apiLang} />}

            <ProjectBottomNav
                tabs={config.bottomNav.customTabs}
                showPlatformMenu={config.bottomNav.showPlatformMenu}
                activeTab={activeTab}
                onTabChange={handleTabChange}
            />
            </ProjectThemeProvider>
            <InstallPrompt />
            </div>
        </>
    );
}
