import { ChevronDown } from 'lucide-react'

interface HeroSectionProps {
    buttonText?: string
    onButtonClick?: () => void
    showScrollIndicator?: boolean
    contentMaxWidth?: string
    overline?: string
    headingLine1?: string
    headingLine2?: string
    subtitle?: string
}

export function HeroSection({
    buttonText = 'Start Exploring',
    onButtonClick,
    showScrollIndicator = true,
    contentMaxWidth = 'max-w-[540px]',
    overline = 'Global growth running on LevelUp',
    headingLine1 = 'Growth,',
    headingLine2 = 'reimagined',
    subtitle = 'A new gravity for projects where attention becomes momentum and momentum becomes lasting value.',
}: HeroSectionProps) {
    const handleScrollDown = () => {
        window.scrollTo({
            top: window.innerHeight,
            behavior: 'smooth',
        })
    }

    const handleClick = onButtonClick || handleScrollDown

    return (
        <section className="relative h-screen w-full overflow-hidden">
            <style>{`
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                .animate-blob {
                    animation: blob 15s infinite alternate ease-in-out;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
                .animation-delay-4000 {
                    animation-delay: 4s;
                }
            `}</style>

            {/* Layer 0: High-fidelity Stripe-style Mesh Gradient Background */}
            <div className="absolute inset-0 z-0 bg-white/60 dark:bg-black/60 pointer-events-none" />
            <div className="absolute inset-[-50%] z-[1] pointer-events-none opacity-100 overflow-hidden mix-blend-normal">
                {/* Blue blob positioned behind the CTA button area */}
                <div className="absolute top-[45%] left-[5%] w-[50vw] h-[50vw] rounded-full bg-blue-500/40 dark:bg-blue-600/50 blur-[120px] animate-blob animation-delay-4000" />

                <div className="absolute top-[10%] left-[20%] w-[60vw] h-[60vw] rounded-full bg-blue-300/70 dark:bg-blue-600/40 blur-[130px] animate-blob" />
                <div className="absolute top-[30%] right-[10%] w-[70vw] h-[70vw] rounded-full bg-fuchsia-300/60 dark:bg-fuchsia-600/40 blur-[150px] animate-blob animation-delay-2000" />
                <div className="absolute top-[-10%] right-[30%] w-[80vw] h-[80vw] rounded-full bg-rose-300/60 dark:bg-rose-600/40 blur-[140px] animate-blob" />
                <div className="absolute bottom-[20%] right-[-10%] w-[90vw] h-[60vw] rounded-[100%] bg-amber-200/60 dark:bg-amber-600/30 blur-[160px] animate-blob animation-delay-4000 origin-bottom-right rotate-[25deg]" />
            </div>

            {/* Layer 2: Subtle Grid Pattern */}
            <div className="absolute inset-0 z-[3] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

            {/* Foreground content */}
            <div className={`relative z-10 h-full flex flex-col items-start justify-center text-left px-6 sm:px-12 ${contentMaxWidth} mx-auto pt-20 pb-30`}>
                <div className="space-y-6 w-full">
                    {/* Micro-typography overline */}
                    <div className="font-bold text-[11px] tracking-wide text-neutral-800 dark:text-neutral-200 uppercase mb-2">
                        {overline}
                    </div>

                    {/* Main heading */}
                    <h1 className="font-unbounded font-black tracking-[-0.04em] leading-[1.1] text-4xl sm:text-6xl md:text-[64px] uppercase break-words hyphens-auto text-slate-950 dark:text-white">
                        <span className="block">
                            {headingLine1}
                        </span>
                        <span className="block">
                            {headingLine2}
                        </span>
                    </h1>

                    {/* Subtitle */}
                    <p className="text-base sm:text-lg text-slate-800 dark:text-slate-200 font-medium leading-relaxed max-w-[95%] sm:max-w-[420px] mt-6">
                        {subtitle}
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex items-center gap-3 pt-6 w-full">
                        <button
                            onClick={handleClick}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-8 h-12 bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 backdrop-blur-md border border-black/10 dark:border-white/10 text-slate-900 dark:text-white font-bold font-unbounded capitalize tracking-wider rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-sm transition-all cursor-pointer"
                        >
                            {buttonText}
                        </button>
                    </div>
                </div>
            </div>

            {/* Scroll indicator */}
            {showScrollIndicator && (
                <button
                    onClick={handleScrollDown}
                    className="absolute bottom-28 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-neutral-400 dark:text-white/40 hover:text-neutral-600 dark:hover:text-white/70 transition-colors cursor-pointer"
                    aria-label="Scroll down"
                >
                    <span className="text-[10px] uppercase tracking-[0.2em] font-unbounded font-bold">
                        Explore
                    </span>
                    <ChevronDown className="w-5 h-5 animate-bounce" />
                </button>
            )}
        </section >
    )
}
