import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Check, ExternalLink, Gamepad2, Twitter, Send, PlayCircle, Gift, CalendarCheck, UserPlus, ChevronDown, ChevronUp, Trophy, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { TaskDrawer } from '@/components/ui/task-drawer';
import { ProjectButton } from '@/components/ui/project-button';
import { apiFetch, getAuthToken, redirectToLogin } from '@/api/client';
import { useTranslation } from 'react-i18next';
import { toastManager } from '@/components/ui/toast';
import { normalizeApiLang } from '@/lib/lang';
import { getFacebookTrackingData } from '@/lib/facebookTracking';

export interface TaskItem {
    id: string;
    groupId?: string | number;
    title: string;
    reward: string;
    iconType?: 'twitter' | 'game' | 'external' | 'telegram' | 'discord' | 'video' | 'gift' | 'checkin' | 'invite';
    iconUrl?: string; // If custom image
    status?: 'todo' | 'done' | 'locked';
    canSubmit?: boolean;
    failRedirectType?: string | null;
    code?: string;
    taskType?: 'X' | 'Q' | 'N' | 'V' | 'T' | 'S' | string;
    videoUrl?: string;
    specialPage1?: any;
    specialPage2?: any;
    actionButtonText?: string;
    actionButtonUrl?: string;
    actionButtonAvailable?: boolean | string | number;
    verifyType?: string;
    userStatus?: 'NOT_STARTED' | 'IN_PROGRESS' | 'PENDING_VERIFY' | 'COMPLETED' | string;
}

interface TaskGroupBlockProps {
    title?: string;
    titleIcon?: string; // URL
    groupImage?: string; // Illustration image URL
    groupRewardAmount?: string | number | null;
    groupRewardDesc?: string | null;
    tasks: TaskItem[];
    rootGroupId?: string | number;
    onTaskSuccess?: () => void;
    onSurveySuccess?: () => void;
    isXBound?: boolean;
    onBindX?: () => void;
    isTelegramBound?: boolean;
    isDiscordBound?: boolean;
    meLoading?: boolean;
    drawerStyle?: {
        backgroundColor?: string;
    };
    collapsible?: boolean;
    showGroupRewardCard?: boolean;
    allGroupsCompleted?: boolean;
    guestLoginCta?: boolean;
}

const IconMap: Record<string, React.ReactNode> = {
    'twitter': <Twitter className="w-5 h-5" />,
    'telegram': <Send className="w-5 h-5" />,
    'discord': <ExternalLink className="w-5 h-5" />,
    'video': <PlayCircle className="w-5 h-5" />,
    'gift': <Gift className="w-5 h-5" />,
    'checkin': <CalendarCheck className="w-5 h-5" />,
    'invite': <UserPlus className="w-5 h-5" />,
    'game': <Gamepad2 className="w-5 h-5" />,
    'external': <ExternalLink className="w-5 h-5" />,
    'default': <Gamepad2 className="w-5 h-5" />
};

const isDevBypassAllowed = () => {
    if (typeof window === 'undefined') return false;
    if (import.meta.env.DEV) return true;
    const host = String(window.location.hostname || '').toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local') || host.includes('backend-dev.levelup.land');
};

const getDevBypassValue = () => {
    if (!isDevBypassAllowed() || typeof window === 'undefined') return false;
    const memoryFlag = (window as any).__FORCE_CAN_SUBMIT__ === true;
    const persistedFlag = window.localStorage.getItem('__FORCE_CAN_SUBMIT__') === '1';
    return memoryFlag || persistedFlag;
};

type GroupStatus = 'completed' | 'active' | 'upcoming' | 'locked';

function computeGroupStatus(tasks: TaskItem[]): GroupStatus {
    if (!tasks || tasks.length === 0) return 'upcoming';
    const isDone = (t: TaskItem) => t.status === 'done' || t.userStatus === 'COMPLETED';
    const isLocked = (t: TaskItem) =>
        t.status === 'locked' ||
        ((t.userStatus === 'NOT_STARTED' || !t.userStatus) && t.canSubmit === false);
    const isStarted = (t: TaskItem) =>
        isDone(t) ||
        t.userStatus === 'IN_PROGRESS' ||
        t.userStatus === 'PENDING_VERIFY' ||
        t.canSubmit === true;
    if (tasks.every(isDone)) return 'completed';
    if (tasks.every(isLocked)) return 'locked';
    if (tasks.some(isStarted)) return 'active';
    return 'upcoming';
}

function GroupRewardCard({
    rewardText,
    groupStatus,
    taskCount,
    completedCount,
}: {
    rewardText: string;
    groupStatus: GroupStatus;
    taskCount: number;
    completedCount: number;
}) {
    const { t } = useTranslation();
    const isCompleted = groupStatus === 'completed';
    const progressPercent = taskCount > 0 ? (completedCount / taskCount) * 100 : 0;

    if (isCompleted) {
        return (
            <div
                className="mb-3"
                style={{
                    borderRadius: 'var(--pj-radius-card, 1.5rem)',
                    background: 'color-mix(in srgb, var(--pj-primary) 8%, var(--pj-card-bg))',
                    border: '1px solid color-mix(in srgb, var(--pj-primary) 20%, transparent)',
                }}
            >
                <div className="px-4 py-2.5 flex items-center gap-2.5">
                    <div
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'color-mix(in srgb, var(--pj-primary) 20%, transparent)' }}
                    >
                        <Check className="w-3.5 h-3.5" strokeWidth={3.5} style={{ color: 'var(--pj-primary)' }} />
                    </div>
                    <span className="text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--pj-text-muted)' }}>
                        {t('Completed')}
                    </span>
                    <span className="ml-auto text-xs whitespace-nowrap" style={{ color: 'var(--pj-text-muted)' }}>
                        {t('Unlocked')} <span className="font-semibold" style={{ color: 'var(--pj-primary)' }}>{rewardText}</span>
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div
            className="mb-3 relative overflow-hidden"
            style={{
                borderRadius: 'var(--pj-radius-card, 1.5rem)',
                background: 'var(--pj-secondary)',
                border: '1px dashed color-mix(in srgb, var(--pj-primary) 40%, transparent)',
            }}
        >
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundColor: 'var(--pj-primary)' }} />
            <div className="relative p-4">
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'color-mix(in srgb, var(--pj-primary) 15%, transparent)' }}
                    >
                        <Gift className="w-5 h-5" style={{ color: 'var(--pj-primary)' }} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs" style={{ color: 'var(--pj-text-muted)' }}>
                            {t('Complete all to unlock')}
                        </p>
                        <p className="text-sm font-bold mt-0.5" style={{ color: 'var(--pj-text)' }}>
                            {rewardText}
                        </p>
                    </div>
                    <div
                        className="text-xs font-semibold shrink-0 px-2.5 py-1 rounded-full"
                        style={{
                            color: 'var(--pj-primary)',
                            backgroundColor: 'color-mix(in srgb, var(--pj-primary) 12%, transparent)',
                        }}
                    >
                        {completedCount}/{taskCount}
                    </div>
                </div>
                <div
                    className="mt-3 h-1 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'color-mix(in srgb, var(--pj-primary) 15%, transparent)' }}
                >
                    <motion.div
                        className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        style={{
                            background: progressPercent > 0 ? 'var(--pj-primary)' : 'transparent',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

const confettiStyleId = 'group-completion-confetti';
if (typeof document !== 'undefined' && !document.getElementById(confettiStyleId)) {
    const style = document.createElement('style');
    style.id = confettiStyleId;
    style.textContent = `
        @keyframes confetti-fall {
            0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
            100% { transform: translateY(60vh) rotate(720deg) scale(0.3); opacity: 0; }
        }
        @keyframes confetti-spread {
            0% { transform: translateX(0); }
            50% { transform: translateX(var(--spread-x, 30px)); }
            100% { transform: translateX(var(--spread-x2, -20px)); }
        }
        @keyframes pulse-ring {
            0% { transform: scale(0.8); opacity: 0.6; }
            50% { transform: scale(1.1); opacity: 0.2; }
            100% { transform: scale(0.8); opacity: 0.6; }
        }
    `;
    document.head.appendChild(style);
}

function ConfettiParticles() {
    const particles = Array.from({ length: 24 }, (_, i) => {
        const colors = ['#a74bf9', '#fbbf24', '#22c55e', '#f472b6', '#60a5fa', '#f97316'];
        const color = colors[i % colors.length];
        const left = Math.random() * 100;
        const delay = Math.random() * 1.5;
        const duration = 2 + Math.random() * 1.5;
        const size = 4 + Math.random() * 6;
        const spreadX = (Math.random() - 0.5) * 80;
        const spreadX2 = (Math.random() - 0.5) * 60;
        const shape = i % 3 === 0 ? 'rounded-full' : i % 3 === 1 ? 'rounded-sm' : '';
        return (
            <div
                key={i}
                className={`absolute ${shape}`}
                style={{
                    left: `${left}%`,
                    top: '-5%',
                    width: size,
                    height: i % 3 === 2 ? size * 2.5 : size,
                    backgroundColor: color,
                    animation: `confetti-fall ${duration}s ease-in ${delay}s forwards, confetti-spread ${duration}s ease-in-out ${delay}s forwards`,
                    '--spread-x': `${spreadX}px`,
                    '--spread-x2': `${spreadX2}px`,
                    opacity: 0.9,
                } as React.CSSProperties}
            />
        );
    });
    return <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">{particles}</div>;
}

function GroupCompletionDialog({
    open,
    onClose,
    rewardText,
    allGroupsCompleted,
    groupTitle,
}: {
    open: boolean;
    onClose: () => void;
    rewardText: string;
    allGroupsCompleted: boolean;
    groupTitle?: string;
}) {
    const { t } = useTranslation();
    const navigate = useNavigate();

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
                        onClick={onClose}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />

                    <ConfettiParticles />

                    <motion.div
                        className="relative w-full max-w-xs rounded-3xl overflow-hidden"
                        initial={{ opacity: 0, scale: 0.7, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', damping: 20, stiffness: 300, delay: 0.1 }}
                        style={{
                            background: 'linear-gradient(180deg, color-mix(in srgb, var(--pj-primary) 15%, var(--pj-card-bg)) 0%, var(--pj-card-bg) 100%)',
                            border: '1px solid color-mix(in srgb, var(--pj-primary) 30%, transparent)',
                        }}
                    >
                        <div
                            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/3 w-40 h-40 rounded-full opacity-30"
                            style={{
                                background: 'radial-gradient(circle, var(--pj-primary) 0%, transparent 70%)',
                                animation: 'pulse-ring 2s ease-in-out infinite',
                            }}
                        />

                        <div className="relative flex flex-col items-center text-center px-6 pt-10 pb-8">
                            <motion.div
                                className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
                                style={{
                                    background: 'color-mix(in srgb, var(--pj-primary) 20%, transparent)',
                                    boxShadow: '0 8px 32px color-mix(in srgb, var(--pj-primary) 25%, transparent)',
                                }}
                                initial={{ scale: 0, rotate: -30 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.3 }}
                            >
                                <Trophy className="w-10 h-10" strokeWidth={2} style={{ color: 'var(--pj-primary)' }} />
                            </motion.div>

                            <motion.h2
                                className="text-xl font-bold mb-2"
                                style={{ color: 'var(--pj-text)' }}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                {allGroupsCompleted ? t('All Tasks Complete!') : t('Group Complete!')}
                            </motion.h2>

                            <motion.p
                                className="text-sm mb-4"
                                style={{ color: 'var(--pj-text-muted)' }}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                            >
                                {groupTitle && <span className="font-medium" style={{ color: 'var(--pj-text)' }}>{groupTitle}</span>}
                            </motion.p>

                            <motion.div
                                className="flex flex-col items-center gap-1 mb-6 px-5 py-3 rounded-2xl"
                                style={{ backgroundColor: 'color-mix(in srgb, var(--pj-primary) 12%, transparent)' }}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.55, type: 'spring', damping: 15 }}
                            >
                                <span className="text-xs" style={{ color: 'var(--pj-text-muted)' }}>{t('Unlocked')}</span>
                                <span className="text-lg font-bold" style={{ color: 'var(--pj-primary)' }}>{rewardText}</span>
                            </motion.div>

                            <motion.button
                                className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-white transition-all active:scale-95"
                                style={{
                                    background: allGroupsCompleted
                                        ? 'linear-gradient(135deg, var(--pj-primary), color-mix(in srgb, var(--pj-primary) 60%, #fbbf24))'
                                        : 'var(--pj-primary)',
                                    boxShadow: '0 4px 20px color-mix(in srgb, var(--pj-primary) 40%, transparent)',
                                }}
                                onClick={() => {
                                    const path = window.location.pathname;
                                    const claimPath = path.endsWith('/') ? `${path}claim` : `${path}/claim`;
                                    navigate({ to: claimPath });
                                    onClose();
                                }}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.65 }}
                                whileTap={{ scale: 0.96 }}
                            >
                                {allGroupsCompleted ? t('Claim Reward') : t('Continue')}
                                <ArrowRight className="w-4 h-4" />
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export function TaskGroupBlock({ title, titleIcon, groupImage, groupRewardAmount: _groupRewardAmount, groupRewardDesc, tasks, rootGroupId, onTaskSuccess, onSurveySuccess, isXBound, onBindX, isTelegramBound, isDiscordBound, meLoading, drawerStyle, collapsible, showGroupRewardCard, allGroupsCompleted, guestLoginCta = false }: TaskGroupBlockProps) {
    const { t } = useTranslation();
    const isMeLoading = Boolean(meLoading ?? (window as any)?.__isMeLoading);
    const meDebug = typeof window !== 'undefined' ? (window as any).__lastMeDebug : undefined;
    const meDebugXBound = Boolean(
        meDebug?.computedXBound ||
        meDebug?.payload?.bindX ||
        (meDebug?.payload?.xUserId && String(meDebug.payload.xUserId).trim().length > 0) ||
        (meDebug?.payload?.xUsername && String(meDebug.payload.xUsername).trim().length > 0)
    );
    const meDebugTelegramBound = Boolean(
        meDebug?.computedTelegramBound ||
        meDebug?.payload?.bindTelegram ||
        (meDebug?.payload?.telegramId && String(meDebug.payload.telegramId).trim().length > 0) ||
        (meDebug?.payload?.telegramName && String(meDebug.payload.telegramName).trim().length > 0)
    );
    const meDebugDiscordBound = Boolean(
        meDebug?.computedDiscordBound ||
        meDebug?.payload?.bindDiscord ||
        (meDebug?.payload?.discordUserId && String(meDebug.payload.discordUserId).trim().length > 0) ||
        (meDebug?.payload?.discordUsername && String(meDebug.payload.discordUsername).trim().length > 0)
    );
    const effectiveXBound = Boolean(isXBound || meDebugXBound);
    const effectiveTelegramBound = Boolean(isTelegramBound || meDebugTelegramBound);
    const effectiveDiscordBound = Boolean(isDiscordBound || meDebugDiscordBound);
    const groupRewardText = String(groupRewardDesc || '').trim();
    const showRewardCard = Boolean(showGroupRewardCard && groupRewardText);
    const groupStatus = computeGroupStatus(tasks);
    const isCollapsible = Boolean(collapsible);
    const completedCount = tasks.filter((task) => task.status === 'done' || task.userStatus === 'COMPLETED').length;
    const [isExpanded, setIsExpanded] = useState(groupStatus === 'active');
    const [showCompletionDialog, setShowCompletionDialog] = useState(false);
    const prevStatusRef = useRef(groupStatus);

    useEffect(() => {
        if (prevStatusRef.current !== groupStatus) {
            const wasCompleted = prevStatusRef.current === 'completed';
            prevStatusRef.current = groupStatus;
            setIsExpanded(groupStatus === 'active');
            if (groupStatus === 'completed' && !wasCompleted && showRewardCard) {
                setShowCompletionDialog(true);
            }
        }
    }, [groupStatus, showRewardCard]);

    const visibleTasks = (() => {
        if (!isCollapsible) return tasks;
        if (isExpanded) return tasks;
        if (groupStatus === 'completed') return [];
        return tasks.slice(0, 2);
    })();

    const hasHiddenTasks = visibleTasks.length < tasks.length;
    const showExpandButton = isCollapsible && (hasHiddenTasks || (isExpanded && groupStatus !== 'active'));
    const groupImageBottomClass = !showRewardCard ? 'bottom-24.5' : '';
    const groupImageBottomStyle = (() => {
        if (!showRewardCard) return undefined;
        if (groupStatus === 'completed') return { bottom: '60px' };
        return { bottom: '98px' };
    })();

    return (
        <div className="mb-8 mt-14 px-4" data-group-status={groupStatus}>
            <div className="relative pt-6">
                {groupImage && (
                    <img
                        src={groupImage}
                        className={`task-group-image absolute right-0 ${groupImageBottomClass} w-40 pointer-events-none z-0 object-contain`}
                        style={groupImageBottomStyle}
                        alt=""
                    />
                )}
                {title && (
                    <div className="mb-3 px-2 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                            {titleIcon && <img src={titleIcon} className="w-6 h-6 object-contain" alt="" />}
                            <h3 className="text-sm font-bold text-[var(--pj-text-muted)] font-unbounded uppercase truncate">{title}</h3>
                        </div>
                        {!showRewardCard && groupRewardText && (
                            <p className="shrink-0 text-xs font-bold text-[var(--pj-accent)]">
                                {groupRewardText}
                            </p>
                        )}
                    </div>
                )}

                {showRewardCard && (
                    <GroupRewardCard
                        rewardText={groupRewardText}
                        groupStatus={groupStatus}
                        taskCount={tasks.length}
                        completedCount={completedCount}
                    />
                )}
            </div>

            {visibleTasks.length > 0 && (
            <div className="space-y-3">
                {(() => {
                    let bindShown = false;
                    return visibleTasks.map((task, idx) => {
                        const showBindX = task.taskType === 'X' && !effectiveXBound && !bindShown;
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
                                    onSuccess={onTaskSuccess}
                                    onSurveySuccess={onSurveySuccess}
                                    showBindX={showBindX}
                                    onBindX={onBindX}
                                    isTelegramBound={effectiveTelegramBound}
                                    isDiscordBound={effectiveDiscordBound}
                                    meLoading={isMeLoading}
                                    rootGroupId={rootGroupId}
                                    drawerStyle={drawerStyle}
                                    guestLoginCta={guestLoginCta}
                                />
                            </motion.div>
                        );
                    });
                })()}
            </div>
            )}

            {showExpandButton && (
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-full mt-3 py-2.5 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors"
                    style={{
                        color: 'var(--pj-text-muted)',
                        backgroundColor: 'var(--pj-card-bg)',
                        borderRadius: 'var(--pj-radius-card, 1.5rem)',
                    }}
                >
                    <span>
                        {isExpanded
                            ? t('Collapse', 'Collapse')
                            : groupStatus === 'completed'
                                ? t('View task list ({{count}})', { count: tasks.length })
                                : t('View all ({{count}})', { count: tasks.length })
                        }
                    </span>
                    {isExpanded
                        ? <ChevronUp className="w-3.5 h-3.5" />
                        : <ChevronDown className="w-3.5 h-3.5" />
                    }
                </button>
            )}

            {showRewardCard && (
                <GroupCompletionDialog
                    open={showCompletionDialog}
                    onClose={() => setShowCompletionDialog(false)}
                    rewardText={groupRewardText}
                    allGroupsCompleted={Boolean(allGroupsCompleted)}
                    groupTitle={title}
                />
            )}
        </div>
    );
}

export function TaskCard({
    task,
    rootGroupId,
    onSuccess,
    onSurveySuccess,
    showBindX,
    onBindX,
    isTelegramBound,
    isDiscordBound,
    meLoading,
    drawerStyle,
    variant = 'default',
    guestLoginCta = false,
}: {
    task: TaskItem;
    rootGroupId?: string | number;
    onSuccess?: () => void;
    onSurveySuccess?: () => void;
    showBindX?: boolean;
    onBindX?: () => void;
    isTelegramBound?: boolean;
    isDiscordBound?: boolean;
    meLoading?: boolean;
    drawerStyle?: { backgroundColor?: string };
    variant?: 'default' | 'daily' | string;
    guestLoginCta?: boolean;
}) {
    const failRedirectType = task.failRedirectType || null;
    const hasToken = Boolean(getAuthToken());
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const apiLang = normalizeApiLang(i18n.resolvedLanguage || i18n.language);
    const [status, setStatus] = useState<'idle' | 'success' | 'fail' | 'need_bind_x' | 'verify_failed' | 'pending_verify'>('idle');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [actionClicked, setActionClicked] = useState(false);
    const [surveyOpen, setSurveyOpen] = useState(false);
    const [surveyLoading, setSurveyLoading] = useState(false);
    const [surveyData, setSurveyData] = useState<any>(null);
    const [surveyError, setSurveyError] = useState<string>("");
    const [surveyAnswers, setSurveyAnswers] = useState<Record<string, any>>({});
    const [bindDialogOpen, setBindDialogOpen] = useState(false);
    const [inviteOpen, setInviteOpen] = useState(false);
    const [inviteCode, setInviteCode] = useState('');
    const [inviteSubmitting, setInviteSubmitting] = useState(false);
    const [videoOpen, setVideoOpen] = useState(false);
    const [videoWatched, setVideoWatched] = useState(false);
    const [videoInstanceKey, setVideoInstanceKey] = useState(0);
    const ytPlayerRef = useRef<any>(null);
    const ytContainerRef = useRef<HTMLDivElement>(null);
    const videoTimerRef = useRef<number | null>(null);
    const watchedTimeRef = useRef(0);
    const [inviteShouldPrompt, setInviteShouldPrompt] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    const [telegramBindOpen, setTelegramBindOpen] = useState(false);
    const [telegramBoundLocal, setTelegramBoundLocal] = useState<boolean>(Boolean(isTelegramBound));
    const [discordBindOpen, setDiscordBindOpen] = useState(false);
    const [discordBoundLocal, setDiscordBoundLocal] = useState<boolean>(Boolean(isDiscordBound));
    const pendingTelegramHandledRef = useRef(false);
    const pendingDiscordHandledRef = useRef(false);
    const meDebug = typeof window !== 'undefined' ? (window as any).__lastMeDebug : undefined;
    const meDebugTelegramBound = Boolean(
        meDebug?.computedTelegramBound ||
        meDebug?.payload?.bindTelegram ||
        (meDebug?.payload?.telegramId && String(meDebug.payload.telegramId).trim().length > 0) ||
        (meDebug?.payload?.telegramName && String(meDebug.payload.telegramName).trim().length > 0)
    );
    const meDebugDiscordBound = Boolean(
        meDebug?.computedDiscordBound ||
        meDebug?.payload?.bindDiscord ||
        (meDebug?.payload?.discordUserId && String(meDebug.payload.discordUserId).trim().length > 0) ||
        (meDebug?.payload?.discordUsername && String(meDebug.payload.discordUsername).trim().length > 0)
    );
    const effectiveTelegramBound = Boolean(telegramBoundLocal || isTelegramBound || meDebugTelegramBound);
    const effectiveDiscordBound = Boolean(discordBoundLocal || isDiscordBound || meDebugDiscordBound);
    const showInstallPrompt = useCallback(() => {
        if (typeof window === 'undefined') return;
        (window as any).__showInstallPrompt?.();
    }, []);

    useEffect(() => {
        if (isTelegramBound) {
            setTelegramBoundLocal(true);
        }
    }, [isTelegramBound]);

    useEffect(() => {
        if (isDiscordBound) {
            setDiscordBoundLocal(true);
        }
    }, [isDiscordBound]);

    useEffect(() => {
        if (effectiveTelegramBound) {
            setTelegramBindOpen(false);
        }
    }, [effectiveTelegramBound]);

    useEffect(() => {
        if (effectiveDiscordBound) {
            setDiscordBindOpen(false);
        }
    }, [effectiveDiscordBound]);

    useEffect(() => {
        if (!inviteOpen) return;
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        const code = params.get('invitecode') || '';
        if (code) {
            setInviteCode(code);
        }
    }, [inviteOpen]);

    // Claim Anome Starter Pack State
    const [claimDrawerOpen, setClaimDrawerOpen] = useState(false);
    const [claimStep, setClaimStep] = useState<1 | 2>(1);
    const [walletAddress, setWalletAddress] = useState('');
    const [claimVerifying, setClaimVerifying] = useState(false);
    const [specialPage1, setSpecialPage1] = useState<any>(null);
    const [specialPage2, setSpecialPage2] = useState<any>(null);
    const [manualProofOpen, setManualProofOpen] = useState(false);
    const [manualProofStep, setManualProofStep] = useState<1 | 2>(1);
    const [manualProofFile, setManualProofFile] = useState<File | null>(null);
    const [manualProofSubmitting, setManualProofSubmitting] = useState(false);
    const [devBypassEnabled, setDevBypassEnabled] = useState<boolean>(getDevBypassValue());

    useEffect(() => {
        if (!isDevBypassAllowed() || typeof window === 'undefined') return;
        const w = window as any;
        if (typeof w.dev !== 'function') {
            w.dev = () => {
                const next = !getDevBypassValue();
                w.__FORCE_CAN_SUBMIT__ = next;
                window.localStorage.setItem('__FORCE_CAN_SUBMIT__', next ? '1' : '0');
                window.dispatchEvent(new CustomEvent('__force_can_submit_changed', { detail: next }));
                return next;
            };
        }
        const onBypassChanged = (evt: Event) => {
            const next = Boolean((evt as CustomEvent<boolean>)?.detail ?? getDevBypassValue());
            setDevBypassEnabled(next);
        };
        window.addEventListener('__force_can_submit_changed', onBypassChanged as EventListener);
        setDevBypassEnabled(getDevBypassValue());
        return () => {
            window.removeEventListener('__force_can_submit_changed', onBypassChanged as EventListener);
        };
    }, []);

    const getInvitePrompted = () => {
        if (typeof window === 'undefined') return false;
        return Boolean((window as any).__invitePrompted);
    };
    const setInvitePrompted = () => {
        if (typeof window === 'undefined') return;
        (window as any).__invitePrompted = true;
    };
    const getInviteBound = () => {
        if (typeof window === 'undefined') return false;
        const scope = String(rootGroupId ?? task?.groupId ?? 'global');
        return window.sessionStorage.getItem(`invite_bound_${scope}`) === '1';
    };
    const setInviteBound = () => {
        if (typeof window === 'undefined') return;
        const scope = String(rootGroupId ?? task?.groupId ?? 'global');
        window.sessionStorage.setItem(`invite_bound_${scope}`, '1');
    };

    const openSurvey = async () => {
        if (!task?.id || isSubmitting || blockedByCanSubmit) return;
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        setBindDialogOpen(false);
        setSurveyOpen(true);
        if (surveyData || surveyLoading) return;
        setSurveyLoading(true);
        setSurveyError("");
        setSurveyAnswers({});
        try {
            const res = await apiFetch<{ data?: any }>(
                `/users/task-groups/tasks/${task.id}/survey?lang=${encodeURIComponent(apiLang)}`
            );
            setSurveyData(res?.data || null);
        } catch {
            setSurveyError(t("Failed to load survey"));
        } finally {
            setSurveyLoading(false);
        }
    };

    const updateAnswer = (key: string, value: any) => {
        setSurveyAnswers((prev) => ({ ...prev, [key]: value }));
    };

    const toggleMulti = (key: string, value: string) => {
        setSurveyAnswers((prev) => {
            const current: string[] = Array.isArray(prev[key]) ? prev[key] : [];
            if (current.includes(value)) {
                return { ...prev, [key]: current.filter((v) => v !== value) };
            }
            return { ...prev, [key]: [...current, value] };
        });
    };

    const handleSurveySubmit = async () => {
        const questions = Array.isArray(surveyData?.questions) ? surveyData.questions : [];
        const missing = questions.some((q: any) => {
            if (!q?.required) return false;
            const key = q?.key || q?.id;
            const value = surveyAnswers[key];
            if (q?.type === 'MULTI') return !Array.isArray(value) || value.length === 0;
            return value === undefined || value === null || value === '';
        });
        if (missing) {
            setSurveyError(t("Please complete required questions."));
            return;
        }
        const answers = questions
            .map((q: any) => {
                const key = q?.key || q?.id;
                const value = surveyAnswers[key];
                if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
                    return null;
                }
                return {
                    questionId: q?.id,
                    value: q?.type === 'MULTI' ? undefined : value,
                    values: q?.type === 'MULTI' ? value : undefined,
                };
            })
            .filter(Boolean);

        try {
            const res = await apiFetch<{ code?: string | number; data?: { status?: string; userStatus?: string } }>(
                `/users/task-groups/tasks/${task.id}/survey/submit`,
                { method: 'POST', body: JSON.stringify({ answers }) }
            );
            const code = String(res?.code ?? '');
            if (code === '0') {
                const submitStatus = String(res?.data?.userStatus || res?.data?.status || '').toUpperCase();
                if (submitStatus === 'PENDING_VERIFY') {
                    setStatus('pending_verify');
                } else if (submitStatus === 'COMPLETED') {
                    setStatus('success');
                    showInstallPrompt();
                }
                setSurveyOpen(false);
                onSurveySuccess?.();
                return;
            }
            setSurveyError(t("Submit failed"));
        } catch (err) {
            setSurveyError(t("Submit failed"));
        }
    };

    useEffect(() => {
        let cancelled = false;
        const token = getAuthToken();
        if (!token || !task?.id) return;
        if (typeof window !== 'undefined') {
            const w = window as any;
            w.__invitePopupPending = (w.__invitePopupPending || 0) + 1;
            w.__invitePopupTotal = (w.__invitePopupTotal || 0) + 1;
            window.dispatchEvent(new CustomEvent('invite-popup-progress', {
                detail: { pending: w.__invitePopupPending, total: w.__invitePopupTotal, done: w.__invitePopupDone || 0 }
            }));
        }
        const finalize = () => {
            if (typeof window === 'undefined') return;
            const w = window as any;
            w.__invitePopupPending = Math.max(0, (w.__invitePopupPending || 1) - 1);
            w.__invitePopupDone = (w.__invitePopupDone || 0) + 1;
            window.dispatchEvent(new CustomEvent('invite-popup-progress', {
                detail: { pending: w.__invitePopupPending, total: w.__invitePopupTotal || 0, done: w.__invitePopupDone }
            }));
        };
        // ensure we always decrement once
        apiFetch<{ data?: { shown?: boolean } }>(`/users/task-groups/tasks/${task.id}/invite-popup`)
            .then((res) => {
                if (cancelled) return;
                const shown = Boolean(res?.data?.shown);
                setInviteShouldPrompt(!shown);
            })
            .catch(() => {
                // ignore
            })
            .finally(finalize);
        return () => {
            cancelled = true;
        };
    }, [task?.id]);

    // YouTube IFrame API: track actual playback time
    useEffect(() => {
        if (!videoOpen || !task.videoUrl) return;
        watchedTimeRef.current = 0;
        setVideoWatched(false);

        // Extract video ID
        const match = task.videoUrl.match(/(?:v=|embed\/|youtu\.be\/)([\w-]{11})/);
        const videoId = match?.[1];
        if (!videoId) return;

        const initPlayer = () => {
            if (!ytContainerRef.current) return;
            // Clear previous
            ytContainerRef.current.innerHTML = '';
            const div = document.createElement('div');
            div.id = `yt-player-${task.id}`;
            ytContainerRef.current.appendChild(div);

            try { ytPlayerRef.current?.destroy?.(); } catch { /* ignore */ }
            ytPlayerRef.current = new (window as any).YT.Player(div.id, {
                videoId,
                width: '100%',
                height: '100%',
                playerVars: { autoplay: 1, rel: 0, modestbranding: 1, controls: 0, disablekb: 1 },
                events: {
                    onStateChange: (e: any) => {
                        const YT = (window as any).YT;
                        if (e.data === YT.PlayerState.PLAYING) {
                            // Start tracking
                            if (videoTimerRef.current) clearInterval(videoTimerRef.current);
                            videoTimerRef.current = window.setInterval(() => {
                                watchedTimeRef.current += 1;
                                try {
                                    const duration = ytPlayerRef.current?.getDuration?.() || 0;
                                    if (duration > 0 && watchedTimeRef.current >= Math.floor(duration * 0.9)) {
                                        setVideoWatched(true);
                                        if (videoTimerRef.current) clearInterval(videoTimerRef.current);
                                    }
                                } catch { /* ignore */ }
                            }, 1000);
                        } else {
                            // Paused / buffering / ended — stop tracking
                            if (videoTimerRef.current) clearInterval(videoTimerRef.current);
                            if (e.data === YT.PlayerState.ENDED) {
                                setVideoWatched(true);
                            }
                        }
                    },
                },
            });
        };

        // Load YT API if not loaded
        if (!(window as any).YT?.Player) {
            const existing = document.getElementById('yt-api-script');
            if (!existing) {
                const tag = document.createElement('script');
                tag.id = 'yt-api-script';
                tag.src = 'https://www.youtube.com/iframe_api';
                document.head.appendChild(tag);
            }
            (window as any).onYouTubeIframeAPIReady = initPlayer;
        } else {
            // Wait for drawer DOM to mount
            const tryInit = (attempt = 0) => {
                if (ytContainerRef.current) {
                    initPlayer();
                    return;
                }
                if (attempt < 10) {
                    window.setTimeout(() => tryInit(attempt + 1), 50);
                }
            };
            tryInit();
        }

        return () => {
            if (videoTimerRef.current) clearInterval(videoTimerRef.current);
            try { ytPlayerRef.current?.destroy?.(); } catch { /* ignore */ }
            ytPlayerRef.current = null;
        };
    }, [videoOpen, task.videoUrl, task.id, videoInstanceKey]);

    const showToast = (message: string, type: 'info' | 'error' | 'success' = 'error') => {
        toastManager.add({ title: message, type });
    };

    const shouldOpenActionLink =
        (task.actionButtonAvailable === true || task.actionButtonAvailable === 'true' || task.actionButtonAvailable === 1) &&
        !!task.actionButtonUrl;
    const isManualTask = task.taskType === 'M' || task.taskType === 'DCM';
    const counterByVerifyType = String(task.verifyType || '').toUpperCase() === 'COUNTER';
    const counterByProgressText = /^\s*\d+\s*\/\s*\d+\s*$/.test(String(task.reward || ''));
    const isCounterTask = counterByVerifyType || counterByProgressText;
    const isPendingVerify = status === 'pending_verify' || task.userStatus === 'PENDING_VERIFY';
    const isCompleted = status === 'success' || task.userStatus === 'COMPLETED';
    const blockedByCanSubmit = task.canSubmit === false && !devBypassEnabled;
    const isLocked = blockedByCanSubmit && task.userStatus === 'NOT_STARTED';
    const showGuestLoginButton = guestLoginCta && !hasToken && !isPendingVerify && !isCompleted;

    const handleFailRedirect = () => {
        if (!failRedirectType) return;
        if (failRedirectType === 'ANCHOR') {
            const el = document.getElementById('daily-tasks-panel');
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }
        }
        if (failRedirectType === 'INTERNAL') {
            navigate({
                to: '.',
                search: { tab: 'frens' },
                replace: true,
            }).catch(() => { });
        }
    };

    const shouldShowVerifyFailedToast = !failRedirectType || failRedirectType === 'NONE';
    const scrollToDailyTasksPanel = () => {
        const el = document.getElementById('daily-tasks-panel');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const submitTask = async () => {
        if (!task?.id || isSubmitting || blockedByCanSubmit) return;
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        setIsSubmitting(true);
        try {
            const res = await apiFetch<{ code?: string | number; message?: string }>(
                `/users/task-groups/tasks/${task.id}/submit`,
                { method: 'POST', body: JSON.stringify(getFacebookTrackingData()) }
            );
            const code = String(res?.code ?? '');
            if (code === '0') {
                setStatus('success');
                showInstallPrompt();
                onSuccess?.();
                return;
            }
            if (code === '403001' || code === '403002' || code === '403003') {
                setStatus('idle');
                setActionClicked(false);
                if (isCounterTask) {
                    scrollToDailyTasksPanel();
                    return;
                }
                if (shouldShowVerifyFailedToast) {
                    showToast(t('Task not completed. Please check and try again.'), 'error');
                }
                handleFailRedirect();
                return;
            }
            if (code === '403020') {
                setStatus('idle');
                setActionClicked(false);
                showToast(t('Proof already used. Please use a different proof.'), 'error');
                return;
            }
            setStatus('idle');
            setActionClicked(false);
            if (isCounterTask) {
                scrollToDailyTasksPanel();
                return;
            }
            if (shouldShowVerifyFailedToast) {
                showToast(t('Task not completed. Please check and try again.'), 'error');
            }
            handleFailRedirect();
        } catch (e) {
            setStatus('idle');
            setActionClicked(false);
            const rawMessage = String((e as any)?.message || '');
            let bizCode = '';
            let bizMessage = '';
            try {
                const parsed = JSON.parse(rawMessage);
                bizCode = String(parsed?.code ?? '');
                bizMessage = String(parsed?.message ?? '');
            } catch {
                // ignore parse error
            }

            const isBusinessVerifyFail =
                bizCode === '40001' ||
                bizCode === '403001' ||
                bizCode === '403002' ||
                bizCode === '403003' ||
                rawMessage.includes('40001') ||
                bizMessage.includes('未通过验证');
            const isProofAlreadyUsed =
                bizCode === '403020' ||
                rawMessage.includes('403020') ||
                bizMessage.includes('凭证已被使用');

            if (isCounterTask && isBusinessVerifyFail) {
                scrollToDailyTasksPanel();
                return;
            }

            if (shouldShowVerifyFailedToast) {
                if (isProofAlreadyUsed) {
                    showToast(t('Proof already used. Please use a different proof.'), 'error');
                } else if (isBusinessVerifyFail) {
                    showToast(t('Task not completed. Please check and try again.'), 'error');
                } else {
                    showToast(t('Verification failed due to a system issue. Please try again later.'), 'error');
                }
            }
            handleFailRedirect();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async () => {
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        if (inviteOpen) return;
        if (inviteShouldPrompt && !getInvitePrompted() && !getInviteBound()) {
            setBindDialogOpen(false);
            setSurveyOpen(false);
            setInviteOpen(true);
            setInvitePrompted();
            return;
        }

        // Special handling for "Claim Anome Starter Pack" task
        if (task.id === 'mission-4' || task.taskType === 'S') {
            setClaimStep(1);
            setWalletAddress('');
            setSpecialPage1(task.specialPage1 || null);
            setSpecialPage2(task.specialPage2 || null);
            setClaimDrawerOpen(true);
            return;
        }

        if (task.taskType === 'Q') {
            await openSurvey();
            return;
        }
        if (task.taskType === 'V' && task.videoUrl && !actionClicked) {
            setVideoWatched(false);
            setVideoInstanceKey((prev) => prev + 1);
            setVideoOpen(true);
            return;
        }
        if (task.taskType === 'T' && !effectiveTelegramBound) {
            setTelegramBindOpen(true);
            return;
        }
        if (task.taskType === 'DC' && !effectiveDiscordBound) {
            setDiscordBindOpen(true);
            return;
        }
        if (task.taskType === 'DCM' && !effectiveDiscordBound) {
            console.log('[TaskGroupBlock] DCM blocked by discord bind', {
                taskId: task.id,
                taskCode: task.code,
                taskType: task.taskType,
                isDiscordBound,
                discordBoundLocal,
                effectiveDiscordBound,
                specialPage1: task.specialPage1 ?? null,
                specialPage2: task.specialPage2 ?? null,
            });
            setDiscordBindOpen(true);
            return;
        }
        if (task.taskType === 'X' && showBindX) {
            setSurveyOpen(false);
            setBindDialogOpen(true);
            return;
        }
        if (isManualTask) {
            console.log('[TaskGroupBlock] manual task open', {
                taskId: task.id,
                taskCode: task.code,
                taskType: task.taskType,
                specialPage1: task.specialPage1 ?? null,
                specialPage2: task.specialPage2 ?? null,
            });
            if (isPendingVerify) return;
            setSpecialPage1(task.specialPage1 || null);
            setSpecialPage2(task.specialPage2 || null);
            setManualProofStep(1);
            setManualProofOpen(true);
            return;
        }
        if (shouldOpenActionLink && !actionClicked) {
            setActionClicked(true);
            window.open(task.actionButtonUrl!, "_blank");
            return;
        }
        await submitTask();
    };

    const handleManualProofSubmit = async () => {
        if (!manualProofFile || manualProofSubmitting) return;
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        setManualProofSubmitting(true);
        try {
            const presignRes = await apiFetch<{ data?: { uploadUrl?: string; fileUrl?: string; objectKey?: string; headers?: Record<string, string> } }>(
                `/users/files/presign`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        fileName: manualProofFile.name,
                        contentType: manualProofFile.type || 'application/octet-stream',
                        size: manualProofFile.size,
                    }),
                }
            );
            const uploadUrl = presignRes?.data?.uploadUrl;
            const fileUrl = presignRes?.data?.fileUrl;
            const objectKey = presignRes?.data?.objectKey;
            if (!uploadUrl || !fileUrl || !objectKey) {
                throw new Error('invalid presign response');
            }

            const uploadHeaders: Record<string, string> = { ...(presignRes?.data?.headers || {}) };
            if (!uploadHeaders['Content-Type'] && manualProofFile.type) {
                uploadHeaders['Content-Type'] = manualProofFile.type;
            }
            const putRes = await fetch(uploadUrl, {
                method: 'PUT',
                headers: uploadHeaders,
                body: manualProofFile,
            });
            if (!putRes.ok) {
                throw new Error(`upload failed: ${putRes.status}`);
            }

            const submitRes = await apiFetch<{ code?: string | number; message?: string }>(
                `/users/task-groups/tasks/${task.id}/submit`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        proofJson: JSON.stringify({
                            fileUrl,
                            objectKey,
                            remark: '',
                        }),
                        ...getFacebookTrackingData(),
                    }),
                }
            );
            const code = String(submitRes?.code ?? '');
            if (code === '403020') {
                showToast(t('Proof already used. Please use a different proof.'), 'error');
                return;
            }
            if (code !== '0') {
                showToast(t('Task not completed. Please check and try again.'), 'error');
                return;
            }

            setStatus('pending_verify');
            setManualProofOpen(false);
            setManualProofStep(1);
            setManualProofFile(null);
            onSuccess?.();
        } catch (err) {
            const rawMessage = String((err as any)?.message || '');
            let bizCode = '';
            let bizMessage = '';
            try {
                const parsed = JSON.parse(rawMessage);
                bizCode = String(parsed?.code ?? '');
                bizMessage = String(parsed?.message ?? '');
            } catch {
                // ignore
            }
            if (bizCode === '403020' || bizMessage.includes('凭证已被使用')) {
                showToast(t('Proof already used. Please use a different proof.'), 'error');
            } else if (
                bizCode === '40001' ||
                bizCode === '403001' ||
                bizCode === '403002' ||
                bizCode === '403003' ||
                rawMessage.includes('40001') ||
                rawMessage.includes('403001') ||
                rawMessage.includes('403002') ||
                rawMessage.includes('403003') ||
                bizMessage.includes('未通过验证')
            ) {
                showToast(t('Task not completed. Please check and try again.'), 'error');
            } else if (rawMessage.includes('403020') || rawMessage.includes('凭证已被使用')) {
                showToast(t('Proof already used. Please use a different proof.'), 'error');
            } else {
                showToast(t('Verification failed due to a system issue. Please try again later.'), 'error');
            }
        } finally {
            setManualProofSubmitting(false);
        }
    };

    const handleInviteSubmit = async () => {
        if (inviteSubmitting) return;
        const code = inviteCode.trim();
        if (!code) {
            showToast(t('Invalid code'));
            return;
        }
        const effectiveGroupId = rootGroupId ?? task?.groupId;
        if (!effectiveGroupId) {
            showToast(t('Invalid code'), 'error');
            return;
        }
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        setInviteSubmitting(true);
        try {
            const res = await apiFetch<{ code?: string | number }>(
                `/users/task-groups/groups/${effectiveGroupId}/invite/bind`,
                { method: 'POST', body: JSON.stringify({ inviteCode: code }) }
            );
            const result = String(res?.code ?? '');
            if (result === '0') {
                showToast(t('Success'), 'success');
                setInviteBound();
                setInviteShouldPrompt(false);
                setInviteOpen(false);
                return;
            }
            showToast(t('Invalid code'), 'error');
        } catch (err) {
            showToast(t('Invalid code'), 'error');
        } finally {
            setInviteSubmitting(false);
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
        localStorage.setItem('tg_bind_pending_task_id', String(task.id));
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
        localStorage.setItem('discord_bind_pending_task_id', String(task.id));
        window.location.assign(`https://discord.com/oauth2/authorize?${params.toString()}`);
    };

    useEffect(() => {
        if (pendingTelegramHandledRef.current) return;
        const pendingTaskId = localStorage.getItem('tg_bind_pending_task_id');
        if (!pendingTaskId) return;
        if (String(pendingTaskId) !== String(task.id)) return;
        if (!effectiveTelegramBound) return;
        pendingTelegramHandledRef.current = true;
        localStorage.removeItem('tg_bind_pending_task_id');
        handleSubmit();
    }, [effectiveTelegramBound, task.id]);

    useEffect(() => {
        if (pendingDiscordHandledRef.current) return;
        const pendingTaskId = localStorage.getItem('discord_bind_pending_task_id');
        if (!pendingTaskId) return;
        if (String(pendingTaskId) !== String(task.id)) return;
        if (!effectiveDiscordBound) return;
        pendingDiscordHandledRef.current = true;
        localStorage.removeItem('discord_bind_pending_task_id');
        handleSubmit();
    }, [effectiveDiscordBound, task.id]);

    const handleClaimVerify = async () => {
        if (!walletAddress.trim()) {
            showToast(t('Please enter wallet address', 'Please enter wallet address'));
            return;
        }

        setClaimVerifying(true);
        try {
            const res = await apiFetch<{ code?: string | number; message?: string }>(
                `/users/task-groups/tasks/${task.id}/submit`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        proofJson: JSON.stringify({ address: walletAddress.trim() }),
                        ...getFacebookTrackingData(),
                    })
                }
            );
            const code = String(res?.code ?? '');

            if (code === '0') {
                setStatus('success');
                setClaimDrawerOpen(false);
                showInstallPrompt();
                onSuccess?.();
                return;
            }
            if (code === '403020') {
                showToast(t('Proof already used. Please use a different proof.'), 'error');
                return;
            }
            if (code === '403022') {
                showToast(t('The wallet address ANOME invite code is invalid and the task cannot be completed.'), 'error');
                return;
            }
            if (code === '40001') {
                showToast(t('Task not completed. Please check and try again.'), 'error');
                return;
            }
            showToast(t('Task not completed. Please check and try again.'), 'error');
        } catch (e) {
            const rawMessage = String((e as any)?.message || '');
            let bizCode = '';
            try {
                const parsed = JSON.parse(rawMessage);
                bizCode = String(parsed?.code ?? '');
            } catch {
                // ignore parse error
            }
            if (bizCode === '403022' || rawMessage.includes('403022')) {
                showToast(t('The wallet address ANOME invite code is invalid and the task cannot be completed.'), 'error');
                return;
            }
            showToast(t('Verify Failed', 'Verify Failed'), 'error');
        } finally {
            setClaimVerifying(false);
        }
    };

    const buttonLabel =
        showGuestLoginButton
            ? t('Claim Rewards')
            : isManualTask
            ? t('GO')
            : status === 'success' ? t('DONE') :
                actionClicked ? t('VERIFY') :
                t('GO');
    const isDisabled = isPendingVerify || isLocked || isCompleted || isSubmitting || manualProofSubmitting;

    const isDailyVariant = variant === 'daily';
    const actionButton = (
        isPendingVerify ? (
            <button
                className="h-8 px-4 rounded-full bg-amber-500/20 text-amber-100 text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)] cursor-not-allowed"
                disabled
                style={{ touchAction: 'pan-y' }}
            >
                {t('Under Review')}
            </button>
        ) : showGuestLoginButton ? (
            <button
                className="h-8 px-4 rounded-full bg-[var(--pj-primary)] text-white text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)] transition-all"
                onClick={handleSubmit}
                style={{ touchAction: 'pan-y' }}
            >
                {t('Claim Rewards')}
            </button>
        ) : isLocked ? (
            <button
                className="h-8 px-4 rounded-full bg-white/10 text-white/60 text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)] cursor-not-allowed"
                disabled
                style={{ touchAction: 'pan-y' }}
            >
                {t('LOCKED')}
            </button>
        ) : isCompleted ? (
            <button
                className="h-8 px-4 rounded-full bg-emerald-500/20 text-black text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)] cursor-not-allowed"
                disabled
                style={{ touchAction: 'pan-y' }}
            >
                <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    {t('DONE')}
                </span>
            </button>
        ) : (
            <button
                className="h-8 px-4 rounded-full bg-[var(--pj-primary)] text-white text-xs font-black uppercase tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.2)] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                onClick={handleSubmit}
                disabled={isDisabled || meLoading}
                style={{ touchAction: 'pan-y' }}
            >
                {isSubmitting ? '...' : buttonLabel}
            </button>
        )
    );

    const renderIcon = (sizeClass: string) => {
        if (task.iconUrl) {
            const raw = String(task.iconUrl).trim();
            if (raw.startsWith('<svg')) {
                return (
                    <span
                        className={`${sizeClass} text-white inline-flex items-center justify-center [&_svg]:block [&_svg]:m-auto [&_svg]:w-full [&_svg]:h-full`}
                        dangerouslySetInnerHTML={{ __html: raw }}
                    />
                );
            }
            return <img src={task.iconUrl} className={sizeClass} alt="icon" />;
        }
        return null;
    };

    return (
        <div ref={cardRef} style={{ touchAction: 'pan-y' }}>
            {variant === 'daily' ? (
                <div className="flex items-center justify-between py-3 px-3 min-h-20 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-[var(--pj-primary)]/15">
                            {renderIcon("w-6 h-6 object-contain") || (
                                <CalendarCheck className="w-5 h-5 text-[var(--pj-primary)]" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold truncate text-[var(--pj-text)]">
                                {task.title}
                            </p>
                            {!isDailyVariant && task.reward ? (
                                <p className="text-[10px] font-bold text-[var(--pj-accent)] mt-0.5">{task.reward}</p>
                            ) : null}
                        </div>
                    </div>
                    <div className="shrink-0 ml-3">
                        {actionButton}
                    </div>
                </div>
            ) : (
                <Card className="px-3 py-6 flex items-center gap-4 bg-[var(--pj-card-bg)] border-none shadow-md hover:brightness-110 transition-all rounded-[var(--pj-radius-card)]">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-[var(--pj-secondary)]/70 border border-[color:var(--pj-text-muted)]/20 flex items-center justify-center shrink-0">
                {renderIcon("w-6 h-6 object-contain") ? (
                    renderIcon("w-6 h-6 object-contain")
                ) : (
                    <div className="text-[var(--pj-text)] opacity-80">
                        {task.iconType && IconMap[task.iconType] ? IconMap[task.iconType] : IconMap['default']}
                    </div>
                )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 text-center">
                    <h4 className="text-sm font-bold text-[var(--pj-text)] leading-tight mb-0.5 line-clamp-2">
                        {task.title}
                    </h4>
                {!isDailyVariant && task.reward ? (
                    <p className="text-xs font-bold text-[var(--pj-accent)] drop-shadow-sm">
                        {task.reward}
                    </p>
                ) : null}
                </div>

                {/* Action Button */}
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                        {actionButton}
                    </div>
                </div>
            </Card>
            )}
            <TaskDrawer
                open={bindDialogOpen}
                onOpenChange={setBindDialogOpen}
                title={t('Bind X')}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="flex flex-col h-full">
                    <div className="flex-1 mb-8">
                        <p className="text-sm text-white/70 leading-relaxed">
                            {t('Please bind your X account to continue.')}
                        </p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <ProjectButton
                            variant="primary"
                            className="w-full shadow-lg"
                            onClick={() => {
                                setBindDialogOpen(false);
                                onBindX?.();
                            }}
                        >
                            {t('Bind X')}
                        </ProjectButton>
                        <button
                            className="w-full h-8 text-white/40 text-xs font-bold uppercase tracking-wider hover:text-white transition-colors"
                            onClick={() => setBindDialogOpen(false)}
                        >
                            {t('Cancel')}
                        </button>
                    </div>
                </div>
            </TaskDrawer>
            <TaskDrawer
                open={telegramBindOpen}
                onOpenChange={(open) => {
                    setTelegramBindOpen(open);
                }}
                title={t('Bind Telegram')}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="flex flex-col h-full">
                    <div className="flex-1 mb-6">
                        <p className="text-sm text-white/70 leading-relaxed">
                            {t('Please bind your Telegram account to continue.')}
                        </p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <ProjectButton
                            variant="primary"
                            className="w-full shadow-lg"
                            onClick={() => {
                                setTelegramBindOpen(false);
                                startBindTelegram();
                            }}
                        >
                            {t('Bind Telegram')}
                        </ProjectButton>
                        <button
                            className="w-full h-8 text-white/40 text-xs font-bold uppercase tracking-wider hover:text-white transition-colors"
                            onClick={() => setTelegramBindOpen(false)}
                        >
                            {t('Cancel')}
                        </button>
                    </div>
                </div>
            </TaskDrawer>
            <TaskDrawer
                open={discordBindOpen}
                onOpenChange={(open) => {
                    setDiscordBindOpen(open);
                }}
                title={t('Bind Discord')}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="flex flex-col h-full">
                    <div className="flex-1 mb-6">
                        <p className="text-sm text-white/70 leading-relaxed">
                            {t('Please bind your Discord account to continue.')}
                        </p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <ProjectButton
                            variant="primary"
                            className="w-full shadow-lg"
                            onClick={() => {
                                setDiscordBindOpen(false);
                                startBindDiscord();
                            }}
                        >
                            {t('Bind Discord')}
                        </ProjectButton>
                        <button
                            className="w-full h-8 text-white/40 text-xs font-bold uppercase tracking-wider hover:text-white transition-colors"
                            onClick={() => setDiscordBindOpen(false)}
                        >
                            {t('Cancel')}
                        </button>
                    </div>
                </div>
            </TaskDrawer>
            <TaskDrawer
                open={inviteOpen}
                onOpenChange={setInviteOpen}
                title={t('Invite Code')}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="flex flex-col h-full">
                    <div className="mb-6">
                        <p className="text-sm text-white/70">
                            {t('Enter your invite code to continue.')}
                        </p>
                    </div>
                    <div className="flex-1 mb-8">
                        <input
                            className="w-full rounded-2xl bg-[var(--pj-card-bg)] text-white placeholder:text-white/50 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--pj-primary)]"
                            style={{ backgroundColor: 'var(--pj-card-bg)' }}
                            placeholder={t('Invite code')}
                            value={inviteCode}
                            onChange={(e) => setInviteCode(e.target.value)}
                        />
                    </div>
                    <ProjectButton
                        variant="primary"
                        className="w-full shadow-lg"
                        onClick={handleInviteSubmit}
                        disabled={inviteSubmitting}
                    >
                        {inviteSubmitting ? t('Submitting...') : t('Submit')}
                    </ProjectButton>
                </div>
            </TaskDrawer>
            <TaskDrawer
                open={surveyOpen}
                onOpenChange={setSurveyOpen}
                title={surveyData?.title || t('Survey')}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="space-y-4">
                    <p className="text-sm text-white/70">
                        {surveyData?.description || ''}
                    </p>
                    {surveyLoading ? (
                        <div className="text-sm text-white/70">{t('Loading...')}</div>
                    ) : null}
                    {!surveyLoading && surveyError ? (
                        <div className="rounded-xl border border-red-400/40 bg-red-500/15 text-red-200 text-xs px-3 py-2">
                            {surveyError}
                        </div>
                    ) : null}
                    {!surveyLoading
                        ? (surveyData?.questions || []).map((q: any, i: number) => (
                            <div
                                key={q?.id || i}
                                className="rounded-2xl bg-[var(--pj-card-bg)] !bg-opacity-100 p-4 border border-white/10"
                                style={{ backgroundColor: 'var(--pj-card-bg)' }}
                            >
                                <div className="text-sm font-semibold text-white">
                                    {q?.title || t('Question {{index}}', { index: i + 1 })}
                                    {q?.required ? <span className="text-red-500"> *</span> : null}
                                </div>
                                {q?.type === 'TEXT' ? (
                                    <textarea
                                        className="mt-3 w-full min-h-[90px] rounded-2xl bg-[var(--pj-background)] text-white placeholder:text-white/50 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--pj-primary)]"
                                        style={{ backgroundColor: 'var(--pj-background)' }}
                                        placeholder={t('Enter your answer')}
                                        maxLength={200}
                                        value={surveyAnswers[q?.key || q?.id] || ''}
                                        onChange={(e) => updateAnswer(q?.key || q?.id, e.target.value.slice(0, 200))}
                                    />
                                ) : q?.type === 'NUMBER' ? (
                                    <input
                                        type="number"
                                        className="mt-3 w-full rounded-2xl bg-[var(--pj-background)] text-white placeholder:text-white/50 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--pj-primary)]"
                                        style={{ backgroundColor: 'var(--pj-background)' }}
                                        placeholder={t('Enter a number')}
                                        value={surveyAnswers[q?.key || q?.id] || ''}
                                        onChange={(e) => updateAnswer(q?.key || q?.id, e.target.value)}
                                    />
                                ) : q?.type === 'RATING' ? (
                                    <div className="mt-3 flex gap-2">
                                        {[1, 2, 3, 4, 5].map((v) => (
                                            <label key={v} className="flex items-center gap-1 text-xs text-white">
                                                <input
                                                    type="radio"
                                                    name={`rating-${q?.id || i}`}
                                                    checked={surveyAnswers[q?.key || q?.id] === v}
                                                    onChange={() => updateAnswer(q?.key || q?.id, v)}
                                                />
                                                {v}
                                            </label>
                                        ))}
                                    </div>
                                ) : q?.type === 'MULTI' ? (
                                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white">
                                        {(q?.options || []).map((opt: any, idx: number) => (
                                            <label key={opt?.id || idx} className="flex items-center gap-2 rounded-xl bg-[var(--pj-background)] px-3 py-2 border border-white/10">
                                                <input
                                                    type="checkbox"
                                                    checked={Array.isArray(surveyAnswers[q?.key || q?.id]) && surveyAnswers[q?.key || q?.id].includes(opt?.key || opt?.text || String(idx))}
                                                    onChange={() => toggleMulti(q?.key || q?.id, opt?.key || opt?.text || String(idx))}
                                                />
                                                <span>{opt?.text || opt?.key || t('Option {{index}}', { index: idx + 1 })}</span>
                                            </label>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white">
                                        {(q?.options || []).map((opt: any, idx: number) => (
                                            <label key={opt?.id || idx} className="flex items-center gap-2 rounded-xl bg-[var(--pj-background)] px-3 py-2 border border-white/10">
                                                <input
                                                    type="radio"
                                                    name={`single-${q?.id || i}`}
                                                    checked={surveyAnswers[q?.key || q?.id] === (opt?.key || opt?.text || String(idx))}
                                                    onChange={() => updateAnswer(q?.key || q?.id, opt?.key || opt?.text || String(idx))}
                                                />
                                                <span>{opt?.text || opt?.key || t('Option {{index}}', { index: idx + 1 })}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                        : null}
                    <div className="pt-2">
                        <button
                            className="w-full h-11 rounded-2xl bg-[var(--pj-primary)] text-white font-black uppercase tracking-widest text-sm shadow-[0_8px_20px_rgba(0,0,0,0.25)] hover:brightness-110 transition-all"
                            onClick={handleSurveySubmit}
                        >
                            {t('Submit')}
                        </button>
                    </div>
                </div>
            </TaskDrawer>

            {/* ── Video Player Sheet ── */}
            <TaskDrawer
                open={videoOpen}
                onOpenChange={(open) => {
                    setVideoOpen(open);
                    if (open) {
                        setVideoWatched(false);
                        setVideoInstanceKey((prev) => prev + 1);
                    }
                }}
                title={task.title}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                {/* YouTube Player container */}
                <div
                    key={videoInstanceKey}
                    className="relative w-full rounded-2xl overflow-hidden bg-black shadow-lg mb-5"
                    style={{ aspectRatio: '16/9' }}
                >
                    <div ref={ytContainerRef} className="absolute inset-0 w-full h-full" />
                </div>

                {/* Done button */}
                <div>
                    <p className="text-center text-white/40 text-xs mb-3">
                        {videoWatched
                            ? t('video_completed')
                            : t('video_watch_hint')}
                    </p>
                    <ProjectButton
                        disabled={!videoWatched}
                        variant="primary"
                        className="w-full shadow-lg"
                        onClick={() => { setVideoOpen(false); submitTask(); }}
                    >
                        {t('DONE')}
                    </ProjectButton>
                </div>
            </TaskDrawer>

            {/* ── Claim Anome Starter Pack Drawer ── */}
            <TaskDrawer
                open={claimDrawerOpen}
                onOpenChange={setClaimDrawerOpen}
                title={claimStep === 1 ? (specialPage1?.title || t("How to Claim")) : (specialPage2?.title || t("Verify Claim"))}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="h-full flex flex-col">
                    {claimStep === 1 ? (
                        <>
                            <div className="mb-6">
                                <p className="text-sm text-white/70">
                                    {specialPage1?.description || t('Follow these steps to claim your ANOME Starter Pack')}
                                </p>
                            </div>

                            <div className="flex-1 space-y-4 mb-6">
                                <div className="rounded-2xl bg-[var(--pj-card-bg)] p-4 border border-white/10 text-sm text-white/80 leading-relaxed">
                                    {specialPage1?.stepsJson ? (
                                        <ol className="list-decimal pl-4 space-y-2">
                                            {(Array.isArray(specialPage1.stepsJson) ? specialPage1.stepsJson : JSON.parse(specialPage1.stepsJson || '[]')).map((step: any, idx: number) => (
                                                <li key={idx}>{String(step)}</li>
                                            ))}
                                        </ol>
                                    ) : (
                                        <ol className="list-decimal pl-4 space-y-2">
                                            <li>{t('Go to ANOME platform')}</li>
                                            <li>{t('Click "Go to App" in top right')}</li>
                                            <li>{t('Login with social account')}</li>
                                            <li>{t('Select "Beginner Mode"')}</li>
                                            <li>
                                                {t('Click "Claim Starter Pack"')}
                                                <div className="text-xs text-white/50 mt-1">
                                                    * {t('If using wallet login, switch to AA account for gas fee coverage')}
                                                </div>
                                            </li>
                                            <li>{t('Click wallet address (0x...) in top right, copy address in popup')}</li>
                                            <li>{t('Return here and click "I have claimed"')}</li>
                                        </ol>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3 mt-auto">
                                {specialPage1?.secondaryButtonVisible ? (
                                    <ProjectButton
                                        variant="secondary"
                                        className="w-full shadow-lg"
                                        style={{
                                            ['--pj-btn-secondary-bg' as any]: '#ffffff',
                                            ['--pj-btn-secondary-text' as any]: '#000000',
                                        }}
                                        onClick={() => window.open(specialPage1.secondaryButtonUrl || 'https://anome.xyz', '_blank')}
                                    >
                                        {specialPage1.secondaryButtonText || t('Open ANOME')}
                                    </ProjectButton>
                                ) : null}

                                <ProjectButton
                                    variant="primary"
                                    className="w-full"
                                    onClick={() => setClaimStep(2)}
                                >
                                    {specialPage1?.primaryButtonText || t('I have claimed', 'I have claimed')}
                                </ProjectButton>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="mb-6">
                                <p className="text-sm text-white/70">
                                    {specialPage2?.description || t('Enter the wallet address you used to claim')}
                                </p>
                            </div>

                            <div className="flex-1 mb-6">
                                <div className="flex flex-col gap-3">
                                    <label className="text-xs font-bold text-white/60 uppercase tracking-wider pl-1">
                                        {specialPage2?.inputDesc || t('Wallet Address')}
                                    </label>
                                    <input
                                        className="w-full rounded-2xl bg-[var(--pj-card-bg)] text-white placeholder:text-white/30 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--pj-primary)] font-mono"
                                        style={{ backgroundColor: 'var(--pj-card-bg)' }}
                                        placeholder={specialPage2?.inputPlaceholder || '0x...'}
                                        value={walletAddress}
                                        onChange={(e) => setWalletAddress(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="mt-auto">
                                <ProjectButton
                                    variant="primary"
                                    className="w-full shadow-lg"
                                    onClick={handleClaimVerify}
                                    disabled={claimVerifying || !walletAddress.trim()}
                                >
                                    {claimVerifying ? t('Verifying...') : (specialPage2?.verifyButtonText || t('VERIFY'))}
                                </ProjectButton>

                                <button
                                    className="w-full mt-3 h-8 text-white/40 text-xs font-bold uppercase tracking-wider hover:text-white transition-colors"
                                    onClick={() => setClaimStep(1)}
                                    disabled={claimVerifying}
                                >
                                    {t('Back')}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </TaskDrawer>

            <TaskDrawer
                open={manualProofOpen}
                onOpenChange={setManualProofOpen}
                title={manualProofStep === 1 ? (specialPage1?.title || t('How to Claim')) : (specialPage2?.title || t('Upload Proof'))}
                backgroundColor={drawerStyle?.backgroundColor}
            >
                <div className="h-full flex flex-col">
                    {manualProofStep === 1 ? (
                        <>
                            <div className="mb-6">
                                <p className="text-sm text-white/70">
                                    {specialPage1?.description || t('Please upload proof for manual review.')}
                                </p>
                            </div>
                            <div className="flex-1 space-y-4 mb-6">
                                {specialPage1?.stepsJson ? (
                                    <div className="rounded-2xl bg-[var(--pj-card-bg)] p-4 border border-white/10 text-sm text-white/80 leading-relaxed">
                                        <ol className="list-decimal pl-4 space-y-2">
                                            {(Array.isArray(specialPage1.stepsJson) ? specialPage1.stepsJson : JSON.parse(specialPage1.stepsJson || '[]')).map((step: any, idx: number) => (
                                                <li key={idx}>{String(step)}</li>
                                            ))}
                                        </ol>
                                    </div>
                                ) : null}
                            </div>
                            <div className="space-y-3 mt-auto">
                                {specialPage1?.secondaryButtonVisible ? (
                                    <ProjectButton
                                        variant="secondary"
                                        className="w-full shadow-lg"
                                        style={{
                                            ['--pj-btn-secondary-bg' as any]: '#ffffff',
                                            ['--pj-btn-secondary-text' as any]: '#000000',
                                        }}
                                        onClick={() => window.open(specialPage1.secondaryButtonUrl || task.actionButtonUrl || '', '_blank')}
                                    >
                                        {specialPage1.secondaryButtonText || task.actionButtonText || t('Open ANOME')}
                                    </ProjectButton>
                                ) : null}
                                <ProjectButton
                                    variant="primary"
                                    className="w-full"
                                    onClick={() => setManualProofStep(2)}
                                >
                                    {specialPage1?.primaryButtonText || t('I have claimed', 'I have claimed')}
                                </ProjectButton>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="mb-4">
                                <p className="text-sm text-white/70">
                                    {specialPage2?.description || t('Please upload proof for manual review.')}
                                </p>
                            </div>
                            <div className="flex-1 space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-white/60 uppercase tracking-wider">
                                        {t('Proof File')}
                                    </label>
                                    <input
                                        className="mt-2 w-full rounded-2xl bg-[var(--pj-card-bg)] text-white border border-white/10 px-3 py-3 text-sm"
                                        style={{ backgroundColor: 'var(--pj-card-bg)' }}
                                        type="file"
                                        onChange={(e) => setManualProofFile(e.target.files?.[0] || null)}
                                    />
                                </div>
                            </div>
                            <ProjectButton
                                variant="primary"
                                className="w-full mt-4"
                                onClick={handleManualProofSubmit}
                                disabled={!manualProofFile || manualProofSubmitting}
                            >
                                {manualProofSubmitting ? t('Submitting...') : t('Submit')}
                            </ProjectButton>
                            <button
                                className="w-full mt-3 h-8 text-white/40 text-xs font-bold uppercase tracking-wider hover:text-white transition-colors"
                                onClick={() => setManualProofStep(1)}
                                disabled={manualProofSubmitting}
                            >
                                {t('Back')}
                            </button>
                        </>
                    )}
                </div>
            </TaskDrawer>
        </div>
    );
}
