import { Card } from '@/components/ui/card'
import { Users, CheckCircle, Gift } from 'lucide-react'

const stats = [
    {
        icon: Users,
        value: '50K+',
        label: 'Users',
        color: 'text-purple-400',
    },
    {
        icon: CheckCircle,
        value: '200K+',
        label: 'Tasks',
        color: 'text-blue-400',
    },
    {
        icon: Gift,
        value: '1M+',
        label: 'Rewards',
        color: 'text-amber-400',
    },
]

export function StatsSection() {
    return (
        <div className="px-6 mb-6">
            <Card className="relative overflow-hidden border-none text-white shadow-xl">
                {/* Dark gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-950 opacity-95" />
                {/* Glow accent */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary/15 rounded-full blur-[80px] -translate-y-1/2" />

                <div className="relative p-6">
                    <p className="text-[10px] font-bold text-white/50 tracking-widest uppercase font-unbounded mb-4 text-center">
                        Platform Stats
                    </p>
                    <div className="grid grid-cols-3 gap-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon
                            return (
                                <div key={stat.label} className="flex flex-col items-center text-center gap-1.5">
                                    <Icon className={`w-5 h-5 ${stat.color} mb-1`} />
                                    <span className="text-xl font-black font-unbounded tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
                                        {stat.value}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wider text-white/50 font-bold">
                                        {stat.label}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </Card>
        </div>
    )
}
