import { useState } from "react"
import { Card } from "@/components/ui/card"
import { FacebookIcon, TiktokIcon, XIcon } from "@/components/icons/SocialIcons"

export function FeedsSection() {
    const feeds = [
        {
            id: 1,
            author: "Quest Platform",
            icon: <XIcon className="w-4 h-4 fill-white" />,
            content: "We're launching the new staking protocol next week! Get your tokens ready for massive APY rewards. #DeFi #Crypto",
            time: "2h ago",
            bg: "bg-neutral-900"
        },
        {
            id: 2,
            author: "Quest Community",
            icon: <FacebookIcon className="w-4 h-4 fill-white" />,
            content: "Community meetup in Singapore was a blast! Thanks heavily to everyone who showed up.",
            time: "5h ago",
            bg: "bg-blue-600"
        },
        {
            id: 3,
            author: "Creator Hub",
            icon: <TiktokIcon className="w-4 h-4 fill-white" />,
            content: "New tutorial: How to maximize your daily points income strategy.",
            time: "1d ago",
            bg: "bg-neutral-900"
        },
        {
            id: 4,
            author: "LevelUp Official",
            icon: <XIcon className="w-4 h-4 fill-white" />,
            content: "Season 2 Airdrop snapshot is coming soon. Make sure you complete at least 5 prime quests.",
            time: "2d ago",
            bg: "bg-neutral-900"
        },
        {
            id: 5,
            author: "Game Center",
            icon: <FacebookIcon className="w-4 h-4 fill-white" />,
            content: "The Spin & Win jackpot just hit 1,000,000 points! Who will be the lucky winner today?",
            time: "3d ago",
            bg: "bg-blue-600"
        },
        {
            id: 6,
            author: "Quest Platform",
            icon: <XIcon className="w-4 h-4 fill-white" />,
            content: "Platform maintenance scheduled for tomorrow 02:00 UTC. Expected downtime: 30 mins.",
            time: "4d ago",
            bg: "bg-neutral-900"
        }
    ]

    const [isExpanded, setIsExpanded] = useState(false);
    const visibleFeeds = isExpanded ? feeds : feeds.slice(0, 6);

    return (
        <div className="px-6 mb-24">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold font-unbounded uppercase tracking-tight">Feeds</h3>
                <span className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/15 backdrop-blur-xl text-[10px] font-bold text-foreground uppercase tracking-wider border border-black/10 dark:border-white/25 shadow-[0_2px_12px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_2px_12px_rgba(255,255,255,0.1),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-black/10 dark:hover:bg-white/25 transition-all cursor-pointer">
                    Earn &rarr;
                </span>
            </div>

            <div className="columns-1 md:columns-2 gap-4 space-y-4">
                {visibleFeeds.map((feed) => (
                    <Card key={feed.id} className="break-inside-avoid p-5 border-white/20 bg-white/40 dark:bg-black/20 backdrop-blur-xl hover:bg-white/70 dark:hover:bg-black/40 transition-all duration-300 shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.06)] group">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-8 h-8 rounded-full ${feed.bg} flex items-center justify-center shadow-inner`}>
                                {feed.icon}
                            </div>
                            <div className="flex-1">
                                <h5 className="text-sm font-bold font-unbounded text-neutral-800 dark:text-neutral-100">{feed.author}</h5>
                                <span className="text-[10px] text-neutral-500 font-medium tracking-wide uppercase">{feed.time}</span>
                            </div>
                        </div>
                        <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed font-medium">
                            {feed.content}
                        </p>
                    </Card>
                ))}
            </div>

            {feeds.length > 6 && !isExpanded && (
                <div className="mt-8 flex justify-center">
                    <button
                        onClick={() => setIsExpanded(true)}
                        className="px-6 py-2 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md border border-white/40 dark:border-white/20 text-neutral-700 dark:text-white/80 text-xs font-bold uppercase tracking-widest font-unbounded hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
                    >
                        View More
                    </button>
                </div>
            )}
        </div>
    )
}
