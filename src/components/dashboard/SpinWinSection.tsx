
import { useEffect, useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dices } from "lucide-react"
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

export function SpinWinSection() {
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

    const card = useMemo(() => cards.find((c) => c.bannerKey === "HOME_CARD_3"), [cards]);

    return (
        <div className="px-6 mb-6">
            <Card
                className="relative p-6 overflow-hidden border-none bg-gradient-to-br from-amber-500/90 to-orange-600/90 backdrop-blur-2xl shadow-[0_8px_32px_rgba(245,158,11,0.2)] hover:shadow-[0_12px_40px_rgba(245,158,11,0.3)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group"
                onClick={() => {
                    if (!card?.linkTarget) return;
                    if (card.linkType === "URL") {
                        window.location.href = card.linkTarget;
                        return;
                    }
                    if (card.linkType === "TASK") {
                        window.location.href = `/task?taskid=${card.linkTarget}`;
                        return;
                    }
                    if (card.linkType === "TASKGROUP") {
                        window.location.href = `/quest/${card.linkTarget}`;
                    }
                }}
            >
                {card?.imageUrl ? (
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
                        style={{ backgroundImage: `url('${card.imageUrl}')` }}
                    />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-orange-900/40 to-transparent pointer-events-none" />

                <div className="relative z-10 flex items-center justify-between text-white">
                    <div>
                        <h3 className="text-xl font-black font-unbounded uppercase text-white">{card?.title || "Spin & Win"}</h3>
                        <p className="text-xs font-medium text-white/90 max-w-[150px] mt-1">
                            {card?.subtitle || "Try your luck daily to win massive points and NFT badges."}
                        </p>
                    </div>

                    <Button className="h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white font-bold font-unbounded uppercase tracking-wider rounded-xl shadow-none text-xs">
                        {card?.buttonText || "Play"}
                        <Dices className="w-4 h-4 ml-2" />
                    </Button>
                </div>

                {/* Decorative Pattern */}
                <div className="absolute -right-6 -bottom-6 w-32 h-32 opacity-20 rotate-12">
                    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                        <path fill="#F59E0B" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-4.9C93.6,9.4,82.4,23.1,70.9,34.3C59.4,45.5,47.6,54.2,35.3,61.8C23,69.4,10.2,75.9,-1.9,79.2C-14,82.5,-25.4,82.6,-36.2,77.5C-47,72.4,-57.2,62.1,-65.7,50.2C-74.2,38.3,-81,24.8,-83.2,10.1C-85.4,-4.6,-83,-20.5,-75.6,-34.7C-68.2,-48.9,-55.8,-61.4,-42.2,-68.9C-28.6,-76.4,-13.8,-78.9,0.7,-80.1C15.2,-81.3,30.5,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
                    </svg>
                </div>
            </Card>
        </div>
    )
}
