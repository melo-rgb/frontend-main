import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Clock, Check } from 'lucide-react';
import { TaskCard, type TaskItem } from './TaskGroupBlock';
import { useTranslation } from 'react-i18next';
import { RewardBurstOverlay } from './reward-burst/RewardBurstOverlay';
import { apiFetch } from '@/api/client';
import type { CheckInReward } from './reward-burst/tier-config';
import { normalizeApiLang } from '@/lib/lang';
import { TaskDrawer } from '@/components/ui/task-drawer';
import { ProjectButton } from '@/components/ui/project-button';
import { toastManager } from '@/components/ui/toast';

interface DailyTask {
    id: string;
    title: string;
    reward?: string;
    completed?: boolean;
}

interface DailyCheckInBlockProps {
    title?: string;
    tasks?: DailyTask[];
    taskItems?: TaskItem[];
    rootGroupId?: string | number;
    onTaskSuccess?: () => void;
    onSurveySuccess?: () => void;
    isXBound?: boolean;
    onBindX?: () => void;
    isTelegramBound?: boolean;
    drawerStyle?: { backgroundColor?: string };
    guestLoginCta?: boolean;
}

function getTimeUntilGmt7Midnight(): string {
    const nowUtcMs = Date.now();
    const gmt7OffsetMs = 7 * 60 * 60 * 1000;
    const dayMs = 24 * 60 * 60 * 1000;
    // Pure timestamp math to avoid local timezone side effects.
    const nowAsGmt7Ms = nowUtcMs + gmt7OffsetMs;
    const dayIndexInGmt7 = Math.floor(nowAsGmt7Ms / dayMs);
    const nextMidnightGmt7AsUtcMs = (dayIndexInGmt7 + 1) * dayMs - gmt7OffsetMs;
    const diff = Math.max(0, nextMidnightGmt7AsUtcMs - nowUtcMs);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
}

export function DailyCheckInBlock({
    title,
    tasks = [],
    taskItems,
    rootGroupId,
    onTaskSuccess,
    onSurveySuccess,
    isXBound,
    onBindX,
    isTelegramBound,
    drawerStyle,
    guestLoginCta = false,
}: DailyCheckInBlockProps) {
    const { t, i18n } = useTranslation();
    const apiLang = normalizeApiLang(i18n.resolvedLanguage || i18n.language);
    const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
    const [countdown, setCountdown] = useState(() => getTimeUntilGmt7Midnight());
    const [burstReward, setBurstReward] = useState<CheckInReward | null>(null);
    const [rewardWalletDrawerOpen, setRewardWalletDrawerOpen] = useState(false);
    const [rewardWalletInput, setRewardWalletInput] = useState('');
    const [rewardWalletSubmitting, setRewardWalletSubmitting] = useState(false);
    const [rewardWalletError, setRewardWalletError] = useState('');
    const [pendingWalletReward, setPendingWalletReward] = useState<{
        title?: string;
        amount?: string;
        unit?: string;
    } | null>(null);

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown(getTimeUntilGmt7Midnight());
        }, 60_000);
        return () => clearInterval(timer);
    }, []);

    const handleComplete = (taskId: string) => {
        setCompletedIds(prev => new Set(prev).add(taskId));
    };

    const drawLottery = async (task: TaskItem) => {
        if (task.code !== 'a1_daily_checkin' && task.code !== 'vn_one_daily_checkin') return;
        try {
            const requestUrl = `/users/task-groups/tasks/${task.id}/lottery/draw?lang=${encodeURIComponent(apiLang)}`;
            const res = await apiFetch<{
                code?: string | number;
                data?: {
                    triggered?: boolean;
                    won?: boolean;
                    prizeName?: string;
                    prizeType?: string;
                    amount?: number | string | null;
                    unit?: string | null;
                    requiresWallet?: boolean;
                    walletMissing?: boolean;
                    walletAddress?: string | null;
                    message?: string;
                } | null;
            }>(requestUrl, {
                method: 'POST',
                body: JSON.stringify({}),
            });

            const result = res?.data;
            if (!result?.triggered) return;

            if (!result.won) {
                setPendingWalletReward(null);
                setBurstReward({
                    hasReward: false,
                    emptyMessage: result.prizeName || result.message || "Oops, it's empty this time!",
                });
                return;
            }

            const prizeType = String(result.prizeType || '').toUpperCase();
            const unit = String(result.unit || '').toUpperCase();
            const amountNum = Number(result.amount ?? 0);

            let tier: CheckInReward['tier'] = 'common';
            if (prizeType === 'MANUAL' || unit === 'CARD') {
                tier = 'legendary';
            } else if (prizeType === 'POINTS' && amountNum >= 100) {
                tier = 'rare';
            }

            const needsWalletInput = Boolean(result.requiresWallet && result.walletMissing);
            setRewardWalletInput(String(result.walletAddress || ''));
            setPendingWalletReward(needsWalletInput ? {
                title: result.prizeName || 'Reward',
                amount: result.amount == null ? '' : String(result.amount),
                unit: result.unit || '',
            } : null);

            setBurstReward({
                hasReward: true,
                tier,
                rewardType:
                    unit === 'CARD' || prizeType === 'MANUAL'
                        ? 'physical'
                        : unit === 'TOKEN'
                            ? 'token'
                            : unit === 'POINTS'
                                ? 'token'
                                : 'usdt',
                title: result.prizeName || 'Reward',
                amount: result.amount == null ? '' : String(result.amount),
                unit: result.unit || '',
            });
        } catch {
            // silent failure by product decision
        }
    };

    const handleDailyTaskSuccess = (task: TaskItem) => {
        void drawLottery(task);
        onTaskSuccess?.();
    };

    const handleDailySurveySuccess = (task: TaskItem) => {
        void drawLottery(task);
        onSurveySuccess?.();
    };

    const handleRewardOverlayClose = () => {
        setBurstReward(null);
        if (pendingWalletReward) {
            setRewardWalletError('');
            setRewardWalletDrawerOpen(true);
        }
    };

    const handleRewardWalletSubmit = async () => {
        const wallet = rewardWalletInput.trim();
        if (!wallet) {
            setRewardWalletError(t('Please enter wallet address', 'Please enter wallet address'));
            return;
        }
        if (!/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
            setRewardWalletError(t('Invalid wallet address format'));
            return;
        }

        setRewardWalletSubmitting(true);
        setRewardWalletError('');
        try {
            const res = await apiFetch<{ code?: string | number; message?: string; data?: { wallet?: string | null } }>(
                '/users/task-groups/reward-wallet',
                {
                    method: 'POST',
                    body: JSON.stringify({ wallet }),
                }
            );

            if (String(res?.code ?? '') !== '0') {
                setRewardWalletError(res?.message || t('Oops! Something went wrong. Please try again.'));
                return;
            }

            setRewardWalletInput(String(res?.data?.wallet || wallet));
            setPendingWalletReward(null);
            setRewardWalletDrawerOpen(false);
            toastManager.add({ type: 'success', title: t('Success') });
        } catch (error) {
            const message = String((error as { message?: string })?.message || '');
            setRewardWalletError(message || t('Oops! Something went wrong. Please try again.'));
        } finally {
            setRewardWalletSubmitting(false);
        }
    };

    return (
        <div className="px-4 mb-6" id="daily-tasks-panel">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-[var(--pj-radius-card)] bg-[var(--pj-card-bg)] border border-white/5"
            >
                {/* Top accent line */}
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[var(--pj-primary)] to-transparent opacity-50" />

                {/* Header */}
                <div className="flex items-center justify-between p-4 pb-4">
                    <h3 className="text-sm font-bold text-[var(--pj-text-muted)] font-unbounded uppercase tracking-wider">
                        {title ? t(title) : t('Daily Tasks')}
                    </h3>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5">
                        <Clock className="w-3 h-3 text-[var(--pj-text-muted)]" />
                        <span className="text-[10px] font-bold text-[var(--pj-text-muted)] uppercase tracking-wider">
                            {countdown}
                        </span>
                    </div>
                </div>

                {/* Task List inside card */}
                <div className="px-3 pb-3 space-y-2">
                    {Array.isArray(taskItems) && taskItems.length > 0 ? (
                        (() => {
                            let bindShown = false;
                            return taskItems.map((task, idx) => {
                                const showBindX = task.taskType === 'X' && !isXBound && !bindShown;
                                if (showBindX) bindShown = true;
                                return (
                                    <motion.div
                                        key={task.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: idx * 0.05 }}
                                    >
                                        <TaskCard
                                            task={task}
                                            onSuccess={() => handleDailyTaskSuccess(task)}
                                            onSurveySuccess={() => handleDailySurveySuccess(task)}
                                            showBindX={showBindX}
                                            onBindX={onBindX}
                                            isTelegramBound={isTelegramBound}
                                            rootGroupId={rootGroupId}
                                            drawerStyle={drawerStyle}
                                            guestLoginCta={guestLoginCta}
                                            variant="daily"
                                        />
                                    </motion.div>
                                );
                            });
                        })()
                    ) : (
                        tasks.map((task) => {
                            const isDone = task.completed || completedIds.has(task.id);
                            return (
                                <div
                                    key={task.id}
                                    className="flex items-center justify-between py-3 px-3 min-h-20 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors"
                                >
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                        <div className='w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-[var(--pj-primary)]/15'>
                                            <CalendarCheck className="w-5 h-5 text-[var(--pj-primary)]" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className={`text-sm font-semibold truncate ${isDone ? 'text-white/40' : 'text-[var(--pj-text)]'}`}>
                                                {task.title}
                                            </p>
                                            {task.reward && (
                                                <p className="text-[10px] font-bold text-[var(--pj-accent)] mt-0.5">{task.reward}</p>
                                            )}
                                        </div>
                                    </div>

                                    <motion.button
                                        whileTap={{ scale: 0.92 }}
                                        onClick={() => handleComplete(task.id)}
                                        disabled={isDone}
                                        style={{ touchAction: 'pan-y' }}
                                        className={`rounded-full shrink-0 ml-3 transition-all flex items-center justify-center text-[11px] ${isDone
                                            ? 'h-8 px-4 bg-emerald-500/20 text-black text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)] cursor-not-allowed'
                                            : 'h-8 px-4  font-black uppercase tracking-wider bg-[var(--pj-primary)] text-white hover:brightness-110 shadow-md'
                                            }`}
                                    >
                                        {isDone ? (
                                            <span className="inline-flex items-center gap-1.5">
                                                <Check className="w-3.5 h-3.5" />
                                                {t('DONE')}
                                            </span>
                                        ) : t('GO')}
                                    </motion.button>
                                </div>
                            );
                        })
                    )}
                </div>
            </motion.div>

            {burstReward && (
                <RewardBurstOverlay
                    reward={burstReward}
                    onClose={handleRewardOverlayClose}
                />
            )}

            <TaskDrawer
                open={rewardWalletDrawerOpen}
                onOpenChange={setRewardWalletDrawerOpen}
                title={t('Please enter your wallet address')}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="h-full flex flex-col">
                    <div className="mb-6">
                        <p className="text-sm text-white/70">
                            {t('Please enter your wallet address so customer service can send your reward to your address.')}
                        </p>
                        {pendingWalletReward ? (
                            <p className="mt-3 text-xs text-white/50">
                                {pendingWalletReward.amount && pendingWalletReward.unit
                                    ? `${pendingWalletReward.title || t('Reward')}: ${pendingWalletReward.amount} ${pendingWalletReward.unit}`
                                    : pendingWalletReward.title || t('Reward')}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex-1 mb-6">
                        <div className="flex flex-col gap-3">
                            <label className="text-xs font-bold text-white/60 uppercase tracking-wider pl-1">
                                {t('wallet_address')}
                            </label>
                            <p className="text-xs text-white/55 pl-1">
                                {t('Please enter a valid BSC wallet address starting with 0x, or you can enter it later on the Claim Rewards page from the home screen.')}
                            </p>
                            <input
                                className="w-full rounded-2xl bg-[var(--pj-card-bg)] text-white placeholder:text-white/30 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--pj-primary)] font-mono"
                                style={{ backgroundColor: 'var(--pj-card-bg)' }}
                                placeholder="0x..."
                                value={rewardWalletInput}
                                onChange={(e) => setRewardWalletInput(e.target.value)}
                            />
                            {rewardWalletError ? (
                                <p className="text-xs text-red-300">{rewardWalletError}</p>
                            ) : null}
                        </div>
                    </div>

                    <div className="mt-auto flex flex-col gap-3">
                        <ProjectButton
                            variant="primary"
                            className="w-full shadow-lg"
                            onClick={handleRewardWalletSubmit}
                            disabled={rewardWalletSubmitting || !rewardWalletInput.trim()}
                        >
                            {rewardWalletSubmitting ? t('Submitting...') : t('Submit', 'Submit')}
                        </ProjectButton>
                        <ProjectButton
                            variant="secondary"
                            className="w-full !bg-white !text-black hover:!bg-white/90"
                            onClick={() => setRewardWalletDrawerOpen(false)}
                            disabled={rewardWalletSubmitting}
                        >
                            {t('Enter later on Claim page')}
                        </ProjectButton>
                    </div>
                </div>
            </TaskDrawer>
        </div>
    );
}
