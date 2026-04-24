import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, PackageOpen } from 'lucide-react';
import { ParticleSystem } from './ParticleSystem';
import { TIER_VISUALS, type CheckInReward } from './tier-config';
import { useTranslation } from 'react-i18next';

type Phase = 'enter' | 'charge' | 'burst' | 'reveal' | 'done';
type EmptyPhase = 'enter' | 'open' | 'reveal' | 'done';

interface RewardBurstOverlayProps {
    reward: CheckInReward | null;
    onClose: () => void;
}

export function RewardBurstOverlay({ reward, onClose }: RewardBurstOverlayProps) {
    const { t } = useTranslation();
    const [phase, setPhase] = useState<Phase | EmptyPhase>('enter');
    const [showParticles, setShowParticles] = useState(false);

    const hasReward = reward?.hasReward ?? false;
    const tier = reward?.tier;
    const visual = tier ? TIER_VISUALS[tier] : null;

    useEffect(() => {
        if (!reward) return;

        if (hasReward) {
            // Win path: enter → charge → burst → reveal
            const t1 = setTimeout(() => setPhase('charge'), 400);
            const t2 = setTimeout(() => {
                setPhase('burst');
                setShowParticles(true);
            }, 1200);
            const t3 = setTimeout(() => setPhase('reveal'), 1800);
            return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
        } else {
            // Empty path: enter → open → reveal
            const t1 = setTimeout(() => setPhase('open'), 800);
            const t2 = setTimeout(() => {
                setPhase('reveal');
                setShowParticles(true);
            }, 1400);
            return () => { clearTimeout(t1); clearTimeout(t2); };
        }
    }, [reward, hasReward]);

    if (!reward) return null;

    const shakeAnimation = phase === 'charge' && visual?.shake
        ? { x: [0, -3, 3, -3, 3, -2, 2, 0], transition: { duration: 0.5, repeat: Infinity } }
        : phase === 'charge'
            ? { x: [0, -1, 1, -1, 1, 0], transition: { duration: 0.6, repeat: Infinity } }
            : {};

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[9999] flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {/* Backdrop */}
                <motion.div
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    onClick={phase === 'reveal' ? onClose : undefined}
                />

                {/* Glow background */}
                {hasReward && visual && (phase === 'burst' || phase === 'reveal') && (
                    <motion.div
                        className="absolute inset-0"
                        style={{ background: visual.bgGradient }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    />
                )}

                {/* Particle System */}
                <ParticleSystem
                    visual={visual}
                    isEmpty={!hasReward}
                    active={showParticles}
                />

                {/* Chest / Capsule */}
                <div className="relative z-20 flex flex-col items-center">
                    {(phase === 'enter' || phase === 'charge' || phase === 'open') && (
                        <motion.div
                            className="relative"
                            initial={{ y: 200, scale: 0.5, opacity: 0 }}
                            animate={{
                                y: 0,
                                scale: phase === 'charge' ? 1.1 : 1,
                                opacity: 1,
                                ...shakeAnimation,
                            }}
                            transition={{ type: 'spring', damping: 12, stiffness: 200 }}
                        >
                            {/* Glow ring behind chest */}
                            <motion.div
                                className="absolute inset-0 -m-6 rounded-full"
                                style={{
                                    background: hasReward && visual
                                        ? `radial-gradient(circle, ${visual.color}40 0%, transparent 70%)`
                                        : 'radial-gradient(circle, rgba(100,100,100,0.2) 0%, transparent 70%)',
                                }}
                                animate={phase === 'charge' ? { scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] } : {}}
                                transition={{ duration: 0.8, repeat: Infinity }}
                            />
                            <div className="w-28 h-28 rounded-2xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 flex items-center justify-center shadow-2xl">
                                {phase === 'open' ? (
                                    <PackageOpen className="w-14 h-14 text-gray-400" />
                                ) : (
                                    <motion.div
                                        animate={phase === 'enter' ? { y: [0, -4, 0] } : {}}
                                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                    >
                                        <Gift className="w-14 h-14" style={{ color: visual?.color || '#9ca3af' }} />
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Burst explosion frame */}
                    {phase === 'burst' && hasReward && (
                        <motion.div
                            initial={{ scale: 1, opacity: 1 }}
                            animate={{ scale: 2, opacity: 0 }}
                            transition={{ duration: 0.6, ease: 'easeOut' }}
                            className="w-28 h-28 rounded-2xl flex items-center justify-center"
                            style={{
                                background: `radial-gradient(circle, ${visual?.color || '#fff'}80 0%, transparent 70%)`,
                            }}
                        >
                            <Gift className="w-14 h-14" style={{ color: visual?.color || '#fff' }} />
                        </motion.div>
                    )}

                    {/* Reveal content */}
                    {phase === 'reveal' && (
                        <motion.div
                            className="flex flex-col items-center gap-4"
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                        >
                            {hasReward && visual ? (
                                <>
                                    {/* Tier badge */}
                                    <motion.div
                                        className="px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase"
                                        style={{
                                            backgroundColor: `${visual.color}25`,
                                            color: visual.color,
                                            border: `1px solid ${visual.color}40`,
                                        }}
                                        initial={{ y: -20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.1 }}
                                    >
                                        {t(visual.labelKey)}
                                    </motion.div>

                                    {/* Reward icon */}
                                    <motion.div
                                        className="w-20 h-20 rounded-2xl flex items-center justify-center"
                                        style={{
                                            background: `linear-gradient(135deg, ${visual.color}30, ${visual.color}10)`,
                                            border: `1px solid ${visual.color}30`,
                                        }}
                                        initial={{ scale: 0, rotate: -10 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        transition={{ delay: 0.15, type: 'spring' }}
                                    >
                                        <Gift className="w-10 h-10" style={{ color: visual.color }} />
                                    </motion.div>

                                    {/* Congratulations */}
                                    <motion.p
                                        className="text-xs font-bold uppercase tracking-widest text-white/40"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        {t('You won')}
                                    </motion.p>

                                    {/* Reward title & amount */}
                                    <motion.div
                                        className="text-center"
                                        initial={{ y: 10, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.25 }}
                                    >
                                        <p className="text-2xl font-black text-white">
                                            {reward.amount && reward.unit
                                                ? `${reward.amount} ${reward.unit}`
                                                : reward.title}
                                        </p>
                                        {reward.title && reward.amount && (
                                            <p className="text-sm text-white/50 mt-1">{reward.title}</p>
                                        )}
                                    </motion.div>

                                    {/* Hint text */}
                                    <motion.p
                                        className="text-xs text-white/30 text-center"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.35 }}
                                    >
                                        {t('Head to Claim Rewards to redeem')}
                                    </motion.p>

                                    {/* Awesome button */}
                                    <motion.button
                                        className="mt-1 px-8 py-3 rounded-full font-black text-sm uppercase tracking-wider text-white shadow-lg"
                                        style={{
                                            background: `linear-gradient(135deg, ${visual.color}, ${visual.color}cc)`,
                                            boxShadow: `0 4px 20px ${visual.color}40`,
                                        }}
                                        whileTap={{ scale: 0.95 }}
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.4 }}
                                        onClick={onClose}
                                    >
                                        {t('AWESOME!')}
                                    </motion.button>
                                </>
                            ) : (
                                <>
                                    {/* Empty chest reveal */}
                                    <motion.div
                                        className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring' }}
                                    >
                                        <PackageOpen className="w-10 h-10 text-gray-500" />
                                    </motion.div>

                                    <motion.p
                                        className="text-lg font-bold text-white/60 text-center max-w-[260px]"
                                        initial={{ y: 10, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        {reward.emptyMessage || t("Oops, it's empty this time!")}
                                    </motion.p>

                                    <motion.p
                                        className="text-sm text-white/30 text-center max-w-[240px]"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                    >
                                        {t("Don't give up — come back tomorrow for another shot!")}
                                    </motion.p>

                                    <motion.button
                                        className="mt-2 px-8 py-3 rounded-full font-black text-sm uppercase tracking-wider text-white/70 bg-white/10 border border-white/10"
                                        whileTap={{ scale: 0.95 }}
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.4 }}
                                        onClick={onClose}
                                    >
                                        {t('TRY AGAIN TOMORROW')}
                                    </motion.button>
                                </>
                            )}
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
