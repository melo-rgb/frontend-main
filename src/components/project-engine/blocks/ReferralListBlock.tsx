import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { PartyPopper, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Friend {
    id: string;
    name: string;
    avatarUrl?: string;
    joinTime: string;
    reward: string;
    isBonus?: boolean;
}

interface Props {
    title?: string;
    friends: Friend[];
    claimButtonText?: string;
    hideRewards?: boolean;
}

function EmptyState() {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[var(--pj-secondary)]/60 flex items-center justify-center mb-5">
                <Users className="w-9 h-9 text-[var(--pj-text-muted)]/50" />
            </div>
            <h3 className="text-sm font-bold font-unbounded text-[var(--pj-text-muted)] mb-2">
                {t('No Frens Yet')}
            </h3>
            <p className="text-xs text-[var(--pj-text-muted)]/80 max-w-[240px] leading-relaxed">
                {t('Invite your friends to join. Complete missions together and earn bonus rewards!')}
            </p>
        </div>
    );
}

const formatDateOnly = (value: string) => {
    if (!value) return '';
    return value.includes('T') ? value.split('T')[0] : value;
};

export const ReferralListBlock: React.FC<Props> = ({ friends, title, hideRewards }) => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'rewards' | 'list'>(hideRewards ? 'list' : 'rewards');
    const isEmpty = !friends || friends.length === 0;

    return (
        <div className="px-6 mb-24 min-h-[500px]">
            {/* Header: Tabs or Static Title */}
            <div className="pb-4 pt-2 mb-4 flex items-center gap-6">
                {!hideRewards ? (
                    <>
                        <button
                            onClick={() => setActiveTab('rewards')}
                            className={cn(
                                "text-sm font-bold font-unbounded transition-colors relative pb-2",
                                activeTab === 'rewards' ? "text-[var(--pj-text)]" : "text-[var(--pj-text-muted)] hover:text-[var(--pj-text)]"
                            )}
                        >
                            {t('Frens Rewards')}
                            {activeTab === 'rewards' && (
                                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--pj-primary)] rounded-full shadow-[0_0_8px_rgba(91,108,255,0.8)]" />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('list')}
                            className={cn(
                                "text-sm font-bold font-unbounded transition-colors relative pb-2",
                                activeTab === 'list' ? "text-[var(--pj-text)]" : "text-[var(--pj-text-muted)] hover:text-[var(--pj-text)]"
                            )}
                        >
                            {t('Frens List')}
                            {activeTab === 'list' && (
                                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--pj-primary)] rounded-full shadow-[0_0_8px_rgba(91,108,255,0.8)]" />
                            )}
                        </button>
                    </>
                ) : (
                    <h2 className="text-sm font-bold font-unbounded text-[var(--pj-text)] pb-2">
                        {title ? t(title) : t('Frens List')}
                    </h2>
                )}
            </div>

            <div className="space-y-3 mb-8">
                {activeTab === 'rewards' ? (
                    isEmpty ? (
                        <EmptyState />
                    ) : (
                        <>
                            {friends.map((friend) => (
                                <div
                                    key={friend.id}
                                    className={cn(
                                        "flex items-center justify-between p-4 rounded-2xl border transition-all",
                                        friend.isBonus
                                            ? "bg-gradient-to-r from-[var(--pj-secondary)] to-[#fff7dd] border-amber-400/40 shadow-[0_0_15px_rgba(245,158,11,0.08)]"
                                            : "bg-[var(--pj-card-bg)] border-[color:var(--pj-text-muted)]/20"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        {friend.isBonus ? (
                                            <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                                                <PartyPopper className="w-5 h-5" />
                                            </div>
                                        ) : (
                                            <Avatar className="w-10 h-10 border border-[color:var(--pj-text-muted)]/20">
                                                <AvatarImage src={friend.avatarUrl} />
                                                <AvatarFallback className="bg-[var(--pj-secondary)] text-xs font-bold text-[var(--pj-text)]">
                                                    {friend.name.substring(0, 2).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                        )}

                                        <div>
                                            <div className={cn(
                                                "font-bold text-sm font-unbounded mb-0.5",
                                                friend.isBonus ? "text-amber-800" : "text-[var(--pj-text)]"
                                            )}>
                                                {friend.name}
                                            </div>
                                            <div className={cn(
                                                "text-[10px] font-medium",
                                                friend.isBonus ? "text-amber-200/60" : "text-muted-foreground"
                                            )}>
                                                {formatDateOnly(friend.joinTime)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className={cn(
                                        "font-bold font-unbounded text-sm tracking-tight",
                                        friend.isBonus ? "text-green-400" : "text-green-500"
                                    )}>
                                        {friend.reward}
                                    </div>
                                </div>
                            ))}
                        </>
                    )
                ) : (
                    isEmpty ? (
                        <EmptyState />
                    ) : (
                        <>
                            {friends.filter(f => !f.isBonus).map((friend) => (
                                <div
                                    key={`list-${friend.id}`}
                                    className="flex items-center justify-between p-3 rounded-xl border border-[color:var(--pj-text-muted)]/20 bg-[var(--pj-card-bg)]"
                                >
                                    <div className="flex items-center gap-3">
                                        <Avatar className="w-8 h-8 border border-[color:var(--pj-text-muted)]/20">
                                            <AvatarImage src={friend.avatarUrl} />
                                            <AvatarFallback className="bg-[var(--pj-secondary)] text-[10px] font-bold text-[var(--pj-text)]">
                                                {friend.name.substring(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="font-medium text-sm text-[var(--pj-text)]">
                                            {friend.name}
                                        </div>
                                    </div>
                                    <div className="text-xs text-[var(--pj-text-muted)]">
                                        {formatDateOnly(friend.joinTime)}
                                    </div>
                                </div>
                            ))}
                        </>
                    )
                )}
            </div>
        </div>
    );
};
