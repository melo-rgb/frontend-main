import { motion } from 'framer-motion';

interface StepProgressBlockProps {
    totalSteps: number;
    currentStep: number;
    rewardLabel?: string;
}

export function StepProgressBlock({
    totalSteps,
    currentStep,
}: StepProgressBlockProps) {
    const clampedStep = Math.max(0, Math.min(totalSteps, currentStep));
    const percent = totalSteps > 0 ? (clampedStep / totalSteps) * 100 : 0;

    return (
        <div className="px-6 mb-4">
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {/* Label row */}
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-[var(--pj-text-muted)] uppercase tracking-widest">
                        Progress
                    </span>
                    <span className="text-[11px] font-bold text-white/60 tabular-nums">
                        {clampedStep} / {totalSteps}
                    </span>
                </div>

                {/* Bar */}
                <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-[var(--pj-primary)] to-[var(--pj-accent)] rounded-full"
                    />
                </div>
            </motion.div>
        </div>
    );
}
