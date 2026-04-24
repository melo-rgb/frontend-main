import { motion } from 'framer-motion';
import { useNavigate, useParams } from '@tanstack/react-router';
import { parseQuestIdFromSlug } from '@/lib/questSlug';
import { useTranslation } from 'react-i18next';
import { getAuthToken, redirectToLogin } from '@/api/client';

interface HeroBlockProps {
    title: string;
    subtitle?: string;
    middleText?: string;
    highlightText?: string;
    description?: string;
    backgroundImage?: string;
    buttons?: Array<{ label: string; action: string; variant?: 'primary' | 'secondary' }>;
    showUnlockedPanel?: boolean;
    unlockedBalance?: string;
    unlockedTotal?: string;
    unlockedPercent?: number;
    disableActions?: boolean;
}

export function HeroBlock({
    title,
    subtitle,
    middleText,
    highlightText,
    description,
    buttons,
    showUnlockedPanel,
    unlockedBalance,
    unlockedTotal,
    unlockedPercent,
    disableActions,
}: HeroBlockProps) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { code, groupId } = useParams({ strict: false }) as { code?: string; groupId?: string };
    const clampedUnlocked = Math.max(0, Math.min(100, unlockedPercent ?? 0));
    const paddingPx = 2;
    const dotSizePx = 12;
    const dotRadiusPx = dotSizePx / 2;
    const dotLeft =
        clampedUnlocked === 0
            ? `${paddingPx + dotRadiusPx}px`
            : `calc(${clampedUnlocked}% - ${paddingPx + dotRadiusPx}px)`;
    const parsedQuestId = code && code.startsWith('template-') ? code : parseQuestIdFromSlug(code);

    const handleAction = (action: string) => {
        if (disableActions) return;
        if (!getAuthToken()) {
            redirectToLogin();
            return;
        }
        if (action === 'claim') {
            if (groupId) {
                navigate({ to: `/quest/template-2/${groupId}/claim` });
            } else {
                navigate({ to: `/quest/${code || parsedQuestId || 'anome-one'}/claim` });
            }
        } else if (action === 'invite') {
            navigate({
                to: '.',
                search: { tab: 'frens' },
                replace: true,
            }).catch(() => { });
        }
    };

    return (
        <div className="relative text-center py-10 px-6">
            {subtitle && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[var(--pj-text-muted)] font-bold uppercase tracking-wider text-xs mb-2"
                >
                    {t(subtitle)}
                </motion.div>
            )}

            {title && (
                <motion.h1
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="text-3xl font-black font-unbounded text-[var(--pj-text)] mb-2 text-shadow-sm drop-shadow-md"
                >
                    {title}
                </motion.h1>
            )}

            {middleText && (
                <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="mt-6 text-sm font-unbounded text-[var(--pj-text-muted)] mb-2"
                >
                    {t(middleText)}
                </motion.div>
            )}

            {highlightText && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="text-5xl font-black font-unbounded text-[var(--pj-accent)] mb-3 drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]"
                >
                    {highlightText}
                </motion.div>
            )}

            {description && (
                <p className="text-[var(--pj-text-muted)] text-sm mb-8 max-w-[80%] mx-auto whitespace-pre-line">
                    {t(description)}
                </p>
            )}

            {showUnlockedPanel ? (
                <div>
                    <div className="bg-[#1a1626] rounded-3xl p-6 border border-white/5 shadow-xl text-left mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-white/60 text-sm font-medium">{t('Unlocked')}</span>
                            <span className="text-yellow-400 font-bold text-lg font-unbounded">{unlockedBalance || '0'} / {unlockedTotal || '-'}</span>
                        </div>

                        <div className="h-4 bg-[#2d2442] rounded-full overflow-hidden relative p-[2px]">
                            <div
                                className="absolute inset-0 h-full bg-gradient-to-r from-yellow-500 to-yellow-300 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]"
                                style={{ width: `${clampedUnlocked}%` }}
                            />
                            <div
                                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-200 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                                style={{ left: dotLeft }}
                            />
                        </div>
                    </div>

                    {/* Action Buttons - always visible */}
                    <div className="flex flex-col gap-3">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAction('claim')}
                            className="w-full py-4 rounded-full font-black text-sm uppercase tracking-wider shadow-lg bg-purple-500 hover:bg-purple-400 text-white transition-colors"
                        >
                            {t('Claim Rewards')}
                        </motion.button>
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAction('invite')}
                            className="w-full py-4 rounded-full font-black text-sm uppercase tracking-wider shadow-lg bg-[#1a1626] hover:bg-[#251f35] text-white border border-white/5 transition-colors"
                        >
                            {t('Invite Friends')}
                        </motion.button>
                    </div>
                </div>
            ) : (
                buttons && (
                    <div className="flex flex-col gap-3">
                        {buttons.map((btn, idx) => (
                            <motion.button
                                key={idx}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleAction(btn.action)}
                                className={`w-full py-3 rounded-[var(--pj-radius-button)] font-bold text-sm uppercase tracking-wide shadow-lg transition-transform
                                    ${btn.variant === 'primary'
                                        ? 'bg-[var(--pj-primary)] text-white shadow-[0_4px_14px_rgba(0,0,0,0.25)]'
                                        : 'bg-[var(--pj-secondary)] text-[var(--pj-text)]'
                                    }
                                `}
                            >
                                {btn.label}
                            </motion.button>
                        ))}
                    </div>
                )
            )}
        </div>
    );
}
