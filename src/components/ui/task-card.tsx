import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Check, Lock } from 'lucide-react';

export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CLAIMED' | 'LOCKED';

export interface TaskCardProps {
    title: string;
    reward: string;
    icon: React.ReactNode | string;
    status: TaskStatus;
    variant?: 'default' | 'game' | 'social'; // Corresponds to the 3 styles
    onAction?: () => void;
    className?: string;
}

export function TaskCard({
    title,
    reward,
    icon,
    status,
    variant = 'default',
    onAction,
    className
}: TaskCardProps) {
    const isCompleted = status === 'COMPLETED' || status === 'CLAIMED';
    const isLocked = status === 'LOCKED';

    // Base Container Styles
    const containerClasses = cn(
        "relative flex items-center justify-between p-4 rounded-3xl border transition-all duration-300 overflow-hidden group",
        "bg-[#151515]/80 border-white/10 hover:border-white/20 hover:bg-[#1a1a1a]",
        {
            "opacity-70": isLocked,
        },
        className
    );

    // Render Icon based on type (component or URL)
    const renderIcon = () => {
        if (typeof icon === 'string') {
            return <img src={icon} alt={title} className="w-full h-full object-cover" />;
        }
        return icon;
    };

    // Variant-specific Icon Wrappers
    const IconWrapper = ({ children }: { children: React.ReactNode }) => {
        if (variant === 'game') {
            // Large generic avatar style (Style 1)
            return (
                <div className="relative w-16 h-16 mr-4 shrink-0 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                    {children}
                    {/* Glow effect */}
                    <div className="absolute inset-0 bg-purple-500/20 mix-blend-overlay" />
                </div>
            );
        }
        if (variant === 'social') {
            // Circular Icon (Style 2/3)
            return (
                <div className="relative w-12 h-12 mr-4 shrink-0 flex items-center justify-center rounded-full bg-white/5 border border-white/10">
                    {children}
                </div>
            );
        }
        // Default / Generic
        return (
            <div className="relative w-14 h-14 mr-4 shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-purple-900/50 to-indigo-900/50 flex items-center justify-center border border-white/10">
                {children}
            </div>
        );
    };

    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className={containerClasses}
        >
            {/* Background Glow for Active/Hover state */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            {/* Left Content */}
            <div className="flex items-center flex-1 min-w-0 z-10">
                <IconWrapper>
                    {renderIcon()}
                </IconWrapper>

                <div className="flex flex-col min-w-0">
                    <h3 className="text-sm font-bold text-white truncate pr-2 font-unbounded">
                        {title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-bold text-[#FFD700] drop-shadow-sm font-unbounded">
                            {reward}
                        </span>
                        {isCompleted && (
                            <span className="flex items-center text-[10px] text-green-400 font-bold bg-green-400/10 px-1.5 py-0.5 rounded-full">
                                <Check className="w-3 h-3 mr-0.5" /> Done
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Action */}
            <div className="z-10 pl-2">
                {isLocked ? (
                    <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full bg-white/5 text-white/30 cursor-not-allowed">
                        <Lock className="w-4 h-4" />
                    </Button>
                ) : isCompleted ? (
                    <Button
                        disabled
                        className="h-9 px-6 rounded-full bg-white/10 text-white/50 font-bold text-xs font-unbounded border border-white/5"
                    >
                        DONE
                    </Button>
                ) : (
                    <Button
                        onClick={onAction}
                        className={cn(
                            "h-9 px-6 rounded-full font-black text-xs tracking-wider font-unbounded transition-all duration-300 shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_25px_rgba(168,85,247,0.6)]",
                            "bg-gradient-to-r from-[#8A2BE2] to-[#4B0082] text-white border border-white/20 hover:scale-105"
                        )}
                    >
                        GO
                    </Button>
                )}
            </div>
        </motion.div>
    );
}
