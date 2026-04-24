
import { useEffect, useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Gamepad2, Layers, ArrowRight } from "lucide-react"
import { apiFetch } from "@/api/client"

type HomeCard = {
    id?: string | number;
    bannerKey?: string;
    title?: string;
    subtitle?: string;
    buttonText?: string;
    imageUrl?: string;
    logoUrl?: string;
    linkType?: string;
    linkTarget?: string;
};

export function RecommendedTasks() {
    const [cards, setCards] = useState<HomeCard[]>([]);

    useEffect(() => {
        let cancelled = false;
        apiFetch<{ data?: HomeCard[] }>("/home/banners")
            .then((res) => {
                if (cancelled) return;
                setCards(res?.data || []);
            })
            .catch(() => {
                // keep fallback
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const card1 = useMemo(() => cards.find((c) => c.bannerKey === "HOME_CARD_1"), [cards]);
    const card2 = useMemo(() => cards.find((c) => c.bannerKey === "HOME_CARD_2"), [cards]);

    const tasks = [
        {
            id: card1?.id ?? 1,
            title: card1?.title || "Anome One",
            description: card1?.subtitle || "Complete the starter quest to earn initial rewards.",
            reward: card1?.buttonText || "500 Points",
            iconUrl: card1?.logoUrl || "",
            imageUrl: card1?.imageUrl || "",
            linkType: card1?.linkType,
            linkTarget: card1?.linkTarget,
            icon: <Gamepad2 className="w-5 h-5 text-purple-400" />,
            bg: "bg-purple-500/10"
        },
        {
            id: card2?.id ?? 2,
            title: card2?.title || "Level up Platform",
            description: card2?.subtitle || "Verify your email and connect social accounts.",
            reward: card2?.buttonText || "300 Points",
            iconUrl: card2?.logoUrl || "",
            imageUrl: card2?.imageUrl || "",
            linkType: card2?.linkType,
            linkTarget: card2?.linkTarget,
            icon: <Layers className="w-5 h-5 text-blue-400" />,
            bg: "bg-blue-500/10"
        }
    ]

    return (
        <div className="px-6 mb-10">
            <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold font-unbounded uppercase tracking-tight">Tasks</h3>
                <span className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/15 backdrop-blur-xl text-[10px] font-bold text-foreground uppercase tracking-wider border border-black/10 dark:border-white/25 shadow-[0_2px_12px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_2px_12px_rgba(255,255,255,0.1),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-black/10 dark:hover:bg-white/25 transition-all cursor-pointer">
                    View All &rarr;
                </span>
            </div>

            <div className="space-y-3">
                {tasks.map((task) => (
                    <Card
                        key={task.id}
                        className="p-4 sm:p-5 flex items-center gap-4 border-white/40 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl hover:bg-white/80 dark:hover:bg-black/60 shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.06)] transition-all duration-300 cursor-pointer group"
                        onClick={() => {
                            if (!task.linkTarget) return;
                            if (task.linkType === "URL") {
                                window.location.href = task.linkTarget;
                                return;
                            }
                            if (task.linkType === "TASK") {
                                window.location.href = `/task?taskid=${task.linkTarget}`;
                                return;
                            }
                            if (task.linkType === "TASKGROUP") {
                                window.location.href = `/quest/${task.linkTarget}`;
                            }
                        }}
                    >
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden">
                            {task.iconUrl ? (
                                <img src={task.iconUrl} alt="logo" className="w-full h-full object-contain" />
                            ) : (
                                task.icon
                            )}
                        </div>
                        <div className="flex-1 min-w-0 text-center pl-1">
                            <h4 className="font-bold font-unbounded text-sm text-neutral-900 dark:text-white truncate">{task.title}</h4>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1 mt-0.5">{task.description}</p>
                            <span className="text-[10px] font-bold text-primary uppercase tracking-wider mt-1.5 block">{task.reward}</span>
                        </div>
                        <Button size="icon" variant="ghost" className="rounded-full h-8 w-8 bg-neutral-100 dark:bg-white/10 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-900 transition-colors duration-300">
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    )
}
