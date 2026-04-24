import { Wallet, Users, CheckCircle } from 'lucide-react';
// import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface Props {
    stats: Array<{
        label: string;
        value: string;
        icon: 'wallet' | 'users' | 'check-circle';
        iconUrl?: string;
    }>;
}

export const StatsRowBlock: React.FC<Props> = ({ stats }) => {
    const { t } = useTranslation();
    return (
        <div className="grid grid-cols-2 gap-4 px-6 mb-8">
            {stats.map((stat, idx) => (
                <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative overflow-hidden rounded-3xl bg-[var(--pj-card-bg)] border border-[color:var(--pj-text-muted)]/20 p-5 group"
                >
                    {/* Glow Effect */}
                    <div className="absolute top-0 left-0 w-full h-full bg-[var(--pj-primary)]/5 group-hover:bg-[var(--pj-primary)]/10 transition-colors" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                            {stat.iconUrl ? (
                                <img src={stat.iconUrl} alt="" className="w-10 h-10 object-contain" />
                            ) : (
                                <div className="w-10 h-10 rounded-xl bg-[var(--pj-primary)]/15 text-[var(--pj-primary)] flex items-center justify-center border border-[var(--pj-primary)]/25 shadow-[0_0_15px_rgba(91,108,255,0.15)]">
                                    {stat.icon === 'wallet' ? <Wallet className="w-5 h-5" /> :
                                        stat.icon === 'check-circle' ? <CheckCircle className="w-5 h-5" /> :
                                            <Users className="w-5 h-5" />}
                                </div>
                            )}
                        </div>
                        <div className="font-black font-unbounded text-2xl text-[var(--pj-text)] mb-1 tracking-tight">
                            {stat.value}
                        </div>
                        <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                            {t(stat.label)}
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
};
