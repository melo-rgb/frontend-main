import { Lock } from 'lucide-react';
import { motion } from 'framer-motion';

interface UnlockBlockProps {
    title?: string;
    targetAmount: string;
    message: string;
    progress?: number; // 0-100
}

export function UnlockBlock({ title, targetAmount, message, progress = 10 }: UnlockBlockProps) {
    return (
        <div className="mx-6 mb-8 relative">
            <div className="w-full p-8 rounded-[32px] border-2 border-dashed border-[color:var(--pj-primary)]/40 bg-[var(--pj-card-bg)] flex flex-col items-center justify-center text-center shadow-[0_4px_24px_rgba(17,24,39,0.08)]">

                {/* Glowing Lock Icon */}
                <div className="mb-4 relative">
                    <div className="absolute inset-0 bg-yellow-500 blur-xl opacity-30 rounded-full" />
                    <Lock className="w-12 h-12 text-yellow-400 relative z-10 fill-yellow-400/20" />
                </div>

                {/* Text */}
                <h3 className="text-xl font-bold font-unbounded text-[var(--pj-accent)] mb-1">
                    {title || `Unlock ${targetAmount}`}
                </h3>
                <p className="text-[var(--pj-text-muted)] text-sm font-medium mb-6">
                    {message}
                </p>

                {/* Progress Bar Container */}
                <div className="w-full h-8 bg-[var(--pj-secondary)] rounded-full relative p-1">
                    {/* Progress Track */}
                    <div className="relative w-full h-full">
                        {/* Fill */}
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-yellow-500/20 to-yellow-500/50 rounded-full"
                        />

                        {/* Slider Knob (Visual only, locked at progress) */}
                        <motion.div
                            initial={{ left: 0 }}
                            animate={{ left: `${progress}%` }}
                            className="absolute top-0 bottom-0 w-8 h-6 bg-gradient-to-b from-yellow-300 to-yellow-500 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)] -ml-4"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
