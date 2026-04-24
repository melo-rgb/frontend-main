import { Card } from '@/components/ui/card'
import { Target, Gamepad2, Trophy, Gem } from 'lucide-react'

const features = [
    {
        icon: Target,
        title: 'Quests',
        description: 'Complete tasks to earn points and level up',
        color: 'text-purple-400',
        glow: 'bg-purple-500/20',
        border: 'border-purple-500/20',
    },
    {
        icon: Gamepad2,
        title: 'Games',
        description: 'Play mini-games for rewards and fun',
        color: 'text-blue-400',
        glow: 'bg-blue-500/20',
        border: 'border-blue-500/20',
    },
    {
        icon: Trophy,
        title: 'Ranking',
        description: 'Compete on leaderboards each season',
        color: 'text-amber-400',
        glow: 'bg-amber-500/20',
        border: 'border-amber-500/20',
    },
    {
        icon: Gem,
        title: 'Rewards',
        description: 'Claim NFTs, tokens and exclusive perks',
        color: 'text-emerald-400',
        glow: 'bg-emerald-500/20',
        border: 'border-emerald-500/20',
    },
]

export function PlatformFeatures() {
    return (
        <div className="px-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold font-unbounded uppercase tracking-tight">
                    Explore
                </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {features.map((feature) => {
                    const Icon = feature.icon
                    return (
                        <Card
                            key={feature.title}
                            className={`p-4 border-white/10 ${feature.border} bg-white/40 dark:bg-black/20 backdrop-blur-xl hover:bg-white/60 dark:hover:bg-black/30 transition-all duration-300 cursor-pointer group shadow-sm`}
                        >
                            <div
                                className={`w-10 h-10 rounded-xl ${feature.glow} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}
                            >
                                <Icon className={`w-5 h-5 ${feature.color}`} />
                            </div>
                            <h4 className="font-bold font-unbounded text-sm uppercase tracking-tight mb-1">
                                {feature.title}
                            </h4>
                            <p className="text-[11px] text-muted-foreground leading-snug">
                                {feature.description}
                            </p>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}
