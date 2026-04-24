import { ChevronLeft, Coins, History, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useParams } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { getProjectConfig } from '@/data/projects/configMap';
import { BlockRenderer } from '@/components/project-engine/blocks/Registry';
import { apiFetch, getAuthToken, redirectToLogin } from '@/api/client';
import { parseQuestIdFromSlug } from '@/lib/questSlug';
import { useTranslation } from 'react-i18next';
import { normalizeApiLang } from '@/lib/lang';
import { shouldForceVietnameseByCode } from '@/lib/forcedLocale';
import { TaskDrawer } from '@/components/ui/task-drawer';
import { ProjectButton } from '@/components/ui/project-button';
import { getFacebookPixelId, initFacebookPixel, trackFacebookPageView } from '@/lib/facebookTracking';

export function ClaimRewards() {
    const { i18n, t } = useTranslation();
    // 1. Check for Config-driven Layout
    const { code, groupId } = useParams({ strict: false }) as { code?: string; groupId?: string };
    const [taskTemplate, setTaskTemplate] = useState<string | null>(null);
    const routeTemplateKey = groupId ? 'template-2' : (code && code.startsWith('template-') ? code : undefined);
    const templateKey = taskTemplate || routeTemplateKey;
    const config = getProjectConfig(templateKey || '');
    const apiGroupId = groupId || (code && code.startsWith('template-') ? code : parseQuestIdFromSlug(code));
    const forceVietnamese = shouldForceVietnameseByCode(String(apiGroupId || code || ''));
    const apiLang = normalizeApiLang(i18n.resolvedLanguage || i18n.language);
    const fbPixelId = getFacebookPixelId(import.meta.env.NEXT_PUBLIC_FB_PIXEL_ID as string | undefined);
    const [claimStats, setClaimStats] = useState<{
        completedTasks: number;
        totalTasks: number;
        completedReward: number;
        totalReward: number;
        rewardUnit: string;
        progress: number;
    } | null>(null);
    const [claimLoading, setClaimLoading] = useState<boolean>(true);
    const [templateResolved, setTemplateResolved] = useState<boolean>(Boolean(routeTemplateKey));
    const [groupWallet, setGroupWallet] = useState<string>('');
    const [claimItems, setClaimItems] = useState<Array<{
        id: string;
        groupId: string | number;
        title: string;
        value: string;
        claimDisabled: boolean;
    }>>([]);
    const [pointsBalance, setPointsBalance] = useState<number>(0);
    const [hasWallet, setHasWallet] = useState<boolean>(false);
    const [walletAddress, setWalletAddress] = useState<string>('');
    const [walletDrawerOpen, setWalletDrawerOpen] = useState<boolean>(false);
    const [walletSubmitting, setWalletSubmitting] = useState<boolean>(false);
    const [walletError, setWalletError] = useState<string>('');
    const [winnerRecords, setWinnerRecords] = useState<Array<{
        id: string;
        prizeName: string;
        count: number;
        totalAmount: number;
        issueStatus: string;
    }>>([]);

    useEffect(() => {
        initFacebookPixel(fbPixelId);
        trackFacebookPageView();
    }, [fbPixelId, apiGroupId]);

    const parseNumberLike = (value: any): number => {
        if (value === null || value === undefined) return 0;
        if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
        const cleaned = String(value).replace(/[^0-9.]/g, '');
        const parsed = Number(cleaned);
        return Number.isFinite(parsed) ? parsed : 0;
    };

    const formatMaskedWallet = (value: string) => {
        const trimmed = String(value || '').trim();
        if (trimmed.length <= 10) return trimmed;
        return `${trimmed.slice(0, 5)}...${trimmed.slice(-5)}`;
    };

    useEffect(() => {
        if (!forceVietnamese) return;
        const currentLang = i18n.resolvedLanguage || i18n.language;
        if (currentLang?.startsWith('vi')) return;
        void i18n.changeLanguage('vi');
    }, [forceVietnamese, i18n]);

    useEffect(() => {
        setTaskTemplate(null);
        setTemplateResolved(Boolean(routeTemplateKey));
    }, [apiGroupId]);

    useEffect(() => {
        if (!apiGroupId) return;
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        let cancelled = false;
        const requestUrl = `/users/task-groups/groups/code/${apiGroupId}?lang=${encodeURIComponent(apiLang)}`;
        setClaimLoading(true);
        apiFetch<{ data?: any }>(requestUrl)
            .then((res) => {
                if (cancelled) return;
                const data = res?.data || {};
                const apiTemplate = typeof data?.taskTemplate === 'string' ? data.taskTemplate.trim() : '';
                if (apiTemplate) {
                    setTaskTemplate(apiTemplate);
                }
                setGroupWallet(String(data?.wallet || '').trim());
                const completedTasks = parseNumberLike(data?.completedTasks);
                const totalTasks = parseNumberLike(data?.totalTasks);
                const completedReward = parseNumberLike(data?.completedReward ?? data?.rewardReceived);
                const totalReward = parseNumberLike(data?.totalReward ?? data?.rewardAmount);
                const rewardUnit = String(data?.rewardDesc || data?.rewardUnit || '').trim();
                const progress = totalReward > 0 ? (completedReward / totalReward) * 100 : 0;
                const children = Array.isArray(data?.childrenGroups) ? [...data.childrenGroups] : [];
                children.sort((a: any, b: any) => Number(a?.index ?? Number.MAX_SAFE_INTEGER) - Number(b?.index ?? Number.MAX_SAFE_INTEGER));
                const nextClaimItems = children.map((group: any, index: number) => {
                    const tasks = Array.isArray(group?.tasks) ? group.tasks : [];
                    const canClaim = tasks.length > 0 && tasks.every((task: any) => String(task?.userStatus || '').toUpperCase() === 'COMPLETED');
                    const rewardAmount = String(group?.rewardAmount ?? '').trim();
                    const rewardDesc = String(group?.rewardDesc ?? '').trim();
                    const normalizedDesc = rewardDesc.toLowerCase();
                    const normalizedAmount = rewardAmount.toLowerCase();
                    const value = (rewardAmount && rewardDesc && normalizedDesc.includes(normalizedAmount))
                        ? rewardDesc
                        : `${rewardAmount}${rewardAmount && rewardDesc ? ' ' : ''}${rewardDesc}`.trim();
                    return {
                        id: String(group?.id ?? `group-${index}`),
                        groupId: group?.id ?? '',
                        title: String(group?.title || group?.name || '-'),
                        value: value || '-',
                        claimDisabled: !canClaim,
                    };
                });
                setClaimStats({
                    completedTasks,
                    totalTasks,
                    completedReward,
                    totalReward,
                    rewardUnit,
                    progress,
                });
                setClaimItems(nextClaimItems);
            })
            .catch((err) => {
                const message = String((err as { message?: string }).message || "");
                if (message.includes("403")) {
                    redirectToLogin();
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setClaimLoading(false);
                    setTemplateResolved(true);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [apiGroupId, apiLang]);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        let cancelled = false;
        apiFetch<{ data?: {
            balance?: number | string | null;
            hasWallet?: boolean;
            wallet?: string | null;
            lotteryRecords?: Array<{
                prizeCode?: string;
                prizeName?: string;
                issueStatus?: string;
                count?: number | string;
                totalAmount?: number | string;
            }>;
        } }>(`/users/task-groups/groups/code/${apiGroupId}/points?lang=${encodeURIComponent(apiLang)}`)
            .then((res) => {
                if (cancelled) return;
                const data = res?.data || {};
                setPointsBalance(parseNumberLike(data?.balance));
                setHasWallet(Boolean(data?.hasWallet));
                setWalletAddress(String(data?.wallet || '').trim());
                setWinnerRecords(
                    (Array.isArray(data?.lotteryRecords) ? data.lotteryRecords : []).map((record: any, index: number) => ({
                        id: String(record?.prizeCode || `${index}`) + String(record?.issueStatus || ''),
                        prizeName: String(record?.prizeName || '-'),
                        count: parseNumberLike(record?.count),
                        totalAmount: parseNumberLike(record?.totalAmount),
                        issueStatus: String(record?.issueStatus || ''),
                    }))
                );
            })
            .catch((err) => {
                const message = String((err as { message?: string }).message || "");
                if (message.includes("403")) {
                    redirectToLogin();
                }
            });
        return () => {
            cancelled = true;
        };
    }, [apiGroupId]);

    const handleWalletSubmit = async () => {
        const wallet = walletAddress.trim();
        if (!wallet) {
            setWalletError(t('Please enter wallet address'));
            return;
        }
        if (!/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
            setWalletError(t('Invalid wallet address format'));
            return;
        }
        setWalletSubmitting(true);
        setWalletError('');
        try {
            const res = await apiFetch<{ code?: string | number; message?: string; data?: { wallet?: string | null } }>(
                '/users/task-groups/reward-wallet',
                {
                    method: 'POST',
                    body: JSON.stringify({ wallet }),
                }
            );
            if (String(res?.code ?? '') !== '0') {
                setWalletError(res?.message || t('Oops! Something went wrong. Please try again.'));
                return;
            }
            const nextWallet = String(res?.data?.wallet || wallet).trim();
            setWalletAddress(nextWallet);
            setHasWallet(true);
            setWalletDrawerOpen(false);
        } catch (err) {
            setWalletError(String((err as { message?: string }).message || t('Oops! Something went wrong. Please try again.')));
        } finally {
            setWalletSubmitting(false);
        }
    };

    // If config has specific claim layout, use BlockEngine
    const claimBlocks = useMemo(() => {
        if (!config?.layouts?.['claim'] || !claimStats) return null;
        const completedReward = claimStats?.completedReward ?? 0;
        const rewardUnit = claimStats?.rewardUnit ?? '';
        const progress = claimStats?.progress ?? 0;
        return config.layouts['claim'].map((block) => {
            if (block.type === 'UnlockedCard' || block.type === 'AO_UnlockedCard') {
                return {
                    ...block,
                    props: {
                        ...block.props,
                        balance: rewardUnit ? `${completedReward} ${rewardUnit}` : String(completedReward),
                        total: undefined,
                        progress,
                    }
                };
            }
            if (block.type === 'ExchangeList' || block.type === 'AO_ExchangeList') {
                return {
                    ...block,
                    props: {
                        ...block.props,
                        defaultWalletAddress: groupWallet,
                        items: claimItems.length > 0 ? claimItems : (block.props?.items || []),
                    }
                };
            }
            return block;
        });
    }, [config, claimStats, claimItems, groupWallet]);

    if (!routeTemplateKey && !templateResolved) {
        return (
            <div className="min-h-screen bg-[#05010d] text-white font-unbounded pb-20">
                <main className="max-w-[480px] mx-auto pt-24 px-6">
                    <div className="py-10 text-sm text-white/60">Loading...</div>
                </main>
            </div>
        );
    }

    if (config?.layouts?.['claim']) {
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
            '--pj-font-heading': config.theme.fonts?.heading || 'Unbounded, sans-serif',
        } as React.CSSProperties;

        return (
            <div
                className="min-h-screen pb-20 overflow-x-hidden transition-colors duration-500"
                style={{
                    backgroundColor: 'var(--pj-background)',
                    fontFamily: 'var(--pj-font-heading)',
                    color: 'var(--pj-text)',
                    ...cssVars
                }}
            >
                {/* Header */}
                <div className="fixed top-0 left-0 right-0 z-50 bg-[var(--pj-background)]/80 backdrop-blur-md border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                    <div className="max-w-[480px] mx-auto px-6 py-4 flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => history.back()}
                            className="rounded-full bg-white/10 hover:bg-white/20 text-white w-10 h-10"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                        <span className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--pj-primary)' }}>Home</span>
                    </div>
                </div>

                <main className="max-w-[480px] mx-auto pt-24">
                    {claimLoading || !claimBlocks ? (
                        <div className="px-6 py-10 text-sm text-white/60">Loading...</div>
                    ) : (
                        <>
                            <div className="w-full px-6 mb-4">
                                <div className="bg-[#1a1626] rounded-3xl p-6 border border-white/5 shadow-xl">
                                    <div className="flex justify-between items-center">
                                        <span className="text-white/60 text-sm font-medium">{t('My Points')}</span>
                                        <span className="text-yellow-400 font-bold text-lg text-right">{pointsBalance}</span>
                                    </div>
                                </div>
                            </div>
                            {claimBlocks.map((block) => (
                                <BlockRenderer key={block.id} block={block} />
                            ))}
                            <div className="px-6 mt-8 pb-8">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <History className="w-5 h-5 text-[var(--pj-primary)]" />
                                        <h2 className="text-xl font-bold">{t('Winning Records')}</h2>
                                    </div>
                                    {hasWallet ? (
                                        <div className="rounded-full bg-white/10 border border-white/10 px-4 py-2 text-xs font-bold text-white/85">
                                            {formatMaskedWallet(walletAddress)}
                                        </div>
                                    ) : (
                                        <Button
                                            type="button"
                                            onClick={() => {
                                                setWalletError('');
                                                setWalletDrawerOpen(true);
                                            }}
                                            className="rounded-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold px-5 py-2 h-auto text-xs shadow-[0_4px_10px_rgba(139,92,246,0.3)]"
                                        >
                                            <Wallet className="w-4 h-4 mr-1.5" />
                                            {t('Enter Wallet Address')}
                                        </Button>
                                    )}
                                </div>

                                <div className="flex flex-col gap-3">
                                    {winnerRecords.map((record) => (
                                        <div
                                            key={record.id}
                                            className="rounded-3xl border border-white/10 bg-[var(--pj-card-bg)] px-4 py-4"
                                        >
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                                        <Coins className="w-5 h-5 text-[var(--pj-primary)]" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold truncate">{record.prizeName}</p>
                                                        <p className="text-xs text-white/50">
                                                            {t('Winning times')}: {record.count} · {t('Total amount')}: {record.totalAmount}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-center shrink-0 min-w-[88px]">
                                                    <p className={`text-sm font-bold ${record.issueStatus === 'SUCCESS' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                                                        {record.issueStatus === 'SUCCESS' ? t('Issued') : t('Pending Issue')}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </main>
                <TaskDrawer
                    open={walletDrawerOpen}
                    onOpenChange={setWalletDrawerOpen}
                    title={t('Enter Wallet Address')}
                    backgroundColor={config.theme.drawerStyle?.backgroundColor}
                >
                    <div className="h-full flex flex-col">
                        <div className="mb-6">
                            <p className="text-sm text-white/70">
                                {t('Please enter a valid BSC wallet address starting with 0x.')}
                            </p>
                        </div>
                        <div className="flex-1 mb-6">
                            <div className="flex flex-col gap-3">
                                <label className="text-xs font-bold text-white/60 uppercase tracking-wider pl-1">
                                    {t('wallet_address')}
                                </label>
                                <input
                                    className="w-full rounded-2xl bg-[var(--pj-card-bg)] text-white placeholder:text-white/30 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--pj-primary)] font-mono"
                                    style={{ backgroundColor: 'var(--pj-card-bg)' }}
                                    placeholder="0x..."
                                    value={walletAddress}
                                    onChange={(e) => setWalletAddress(e.target.value)}
                                />
                                {walletError ? <p className="text-xs text-red-300">{walletError}</p> : null}
                            </div>
                        </div>
                        <div className="mt-auto">
                            <ProjectButton
                                variant="primary"
                                className="w-full shadow-lg"
                                onClick={handleWalletSubmit}
                                disabled={walletSubmitting || !walletAddress.trim()}
                            >
                                {walletSubmitting ? t('Submitting...') : t('Confirm')}
                            </ProjectButton>
                        </div>
                    </div>
                </TaskDrawer>
            </div>
        );
    }

    // 2. Fallback: Generic Implementation (for undefined layouts or anome-one)
    const exchangeItems = [
        {
            id: 'item-1',
            title: 'ANOME Rare Card',
            value: '5,000,000 VND',
            image: '/projects-assets/anome/card-rare.png', // Placeholder
            color: 'bg-purple-500',
        },
        {
            id: 'item-2',
            title: '10 USDT',
            value: '250,000 VND',
            image: '/projects-assets/anome/usdt.png', // Placeholder
            color: 'bg-emerald-500',
        },
        {
            id: 'item-3',
            title: 'Physical Game Set',
            value: '1,000,000 VND',
            image: '/projects-assets/anome/game-set.png', // Placeholder
            color: 'bg-purple-600',
        }
    ];

    return (
        <div className="min-h-screen bg-[#05010d] text-white font-unbounded pb-20">
            {/* Header */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-[#05010d]/80 backdrop-blur-md border-b border-white/10">
                <div className="max-w-[480px] mx-auto px-6 py-4 flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => history.back()}
                        className="rounded-full bg-white/10 hover:bg-white/20 text-white w-10 h-10"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <span className="text-sm font-bold text-purple-400 uppercase tracking-wider">Home</span>
                </div>
            </div>

            <main className="max-w-[480px] mx-auto pt-24 px-6">
                <h1 className="text-2xl font-bold mb-6">Rewards</h1>

                {/* Unlocked Balance Card */}
                <div className="bg-[#1a1626] rounded-3xl p-6 mb-8 border border-white/5 shadow-xl">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-white/60 text-sm font-medium">Unlocked Balance</span>
                        <span className="text-yellow-400 font-bold text-lg text-right">20,000 VND</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-4 bg-[#2d2442] rounded-full overflow-hidden relative mb-2">
                        <div className="absolute top-0 left-0 h-full w-[2%] bg-gradient-to-r from-yellow-500 to-yellow-300 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
                        {/* Glow dot */}
                        <div className="absolute top-1/2 left-[2%] -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-200 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                    </div>

                    <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
                        <span>Redeemed: 20,000 VND</span>
                    </div>
                </div>

                <h2 className="text-xl font-bold mb-4">Exchange Items</h2>
                <div className="flex flex-col gap-4">
                    {exchangeItems.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-[#130f1f] rounded-3xl p-4 border border-white/5 hover:border-purple-500/30 transition-colors group"
                        >
                            <div className="flex items-center gap-4">
                                {/* Image Placeholder */}
                                <div className="w-16 h-20 bg-[#1a1626] rounded-xl flex items-center justify-center shrink-0 border border-white/5 overflow-hidden relative">
                                    <div className={`absolute inset-0 opacity-20 ${item.color}`} />
                                    <Coins className="w-6 h-6 text-white/40" />
                                </div>

                                <div className="flex-1">
                                    <h3 className="font-bold text-sm text-white mb-1">{item.title}</h3>
                                    <p className="text-xs text-yellow-500 font-bold mb-2">{item.value}</p>
                                    <Button
                                        className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold rounded-full px-5 text-xs shadow-[0_4px_10px_rgba(139,92,246,0.3)]"
                                    >
                                        Get it
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>
        </div>
    );
}
