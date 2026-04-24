const steps = [
    {
        number: '01',
        title: 'Connect',
        description: 'Link your wallet or create an account to get started',
    },
    {
        number: '02',
        title: 'Explore',
        description: 'Browse quests, play games, and join campaigns',
    },
    {
        number: '03',
        title: 'Earn',
        description: 'Complete tasks to earn points, NFTs, and exclusive rewards',
    },
]

export function HowItWorks() {
    return (
        <div className="px-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold font-unbounded uppercase tracking-tight">
                    How It Works
                </h3>
            </div>

            <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[19px] top-6 bottom-6 w-[2px] bg-gradient-to-b from-purple-500/40 via-blue-500/40 to-emerald-500/40 rounded-full" />

                <div className="space-y-5">
                    {steps.map((step, index) => (
                        <div key={step.number} className="flex items-start gap-4 group">
                            {/* Step number circle */}
                            <div
                                className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-unbounded text-xs font-black border shadow-lg ${index === 0
                                        ? 'bg-purple-500/20 border-purple-500/40 text-purple-300 shadow-purple-500/20'
                                        : index === 1
                                            ? 'bg-blue-500/20 border-blue-500/40 text-blue-300 shadow-blue-500/20'
                                            : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-emerald-500/20'
                                    }`}
                            >
                                {step.number}
                            </div>

                            {/* Content */}
                            <div className="pt-1.5">
                                <h4 className="font-bold font-unbounded text-sm uppercase tracking-tight mb-0.5">
                                    {step.title}
                                </h4>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
