export type RewardTier = 'common' | 'rare' | 'epic' | 'legendary';

export interface TierVisual {
    labelKey: string;
    color: string;          // primary glow color
    bgGradient: string;     // gradient for background burst
    particleColors: string[];
    particleCount: number;
    shake: boolean;
    confetti: boolean;
    borderColor: string;    // for reward card left stripe
}

export const TIER_VISUALS: Record<RewardTier, TierVisual> = {
    common: {
        labelKey: 'COMMON REWARD',
        color: '#cd7f32',
        bgGradient: 'radial-gradient(circle, rgba(205,127,50,0.3) 0%, transparent 70%)',
        particleColors: ['#cd7f32', '#daa520', '#b8860b'],
        particleCount: 20,
        shake: false,
        confetti: false,
        borderColor: '#cd7f32',
    },
    rare: {
        labelKey: 'RARE DROP',
        color: '#4a9eff',
        bgGradient: 'radial-gradient(circle, rgba(74,158,255,0.3) 0%, transparent 70%)',
        particleColors: ['#4a9eff', '#63b3ff', '#2d7fd9'],
        particleCount: 35,
        shake: false,
        confetti: false,
        borderColor: '#4a9eff',
    },
    epic: {
        labelKey: 'EPIC LOOT',
        color: '#a855f7',
        bgGradient: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)',
        particleColors: ['#a855f7', '#c084fc', '#7c3aed'],
        particleCount: 50,
        shake: true,
        confetti: true,
        borderColor: '#a855f7',
    },
    legendary: {
        labelKey: 'LEGENDARY JACKPOT',
        color: '#fbbf24',
        bgGradient: 'radial-gradient(circle, rgba(251,191,36,0.4) 0%, transparent 70%)',
        particleColors: ['#fbbf24', '#f59e0b', '#fcd34d', '#ff6b6b', '#a855f7'],
        particleCount: 80,
        shake: true,
        confetti: true,
        borderColor: '#fbbf24',
    },
};

export interface CheckInReward {
    hasReward: boolean;
    tier?: RewardTier;
    rewardType?: 'token' | 'card' | 'usdt' | 'physical';
    title?: string;
    amount?: string;
    unit?: string;
    image?: string;
    emptyMessage?: string;
}
