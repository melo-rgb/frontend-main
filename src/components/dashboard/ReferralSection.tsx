
import { useEffect, useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Copy } from "lucide-react"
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

export function ReferralSection() {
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

    const card = useMemo(() => cards.find((c) => c.bannerKey === "HOME_CARD_4"), [cards]);

    return (
        <div className="px-6 mb-10">
            <Card
                className="p-6 bg-gradient-to-br from-green-900/40 to-emerald-900/40 border-green-500/20 backdrop-blur-xl shadow-lg cursor-pointer"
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
                        className="absolute inset-0 bg-cover bg-center opacity-40 rounded-3xl"
                        style={{ backgroundImage: `url('${card.imageUrl}')` }}
                    />
                ) : null}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden text-white">
                            {card?.logoUrl ? (
                                <img src={card.logoUrl} alt="logo" className="w-full h-full object-contain" />
                            ) : (
                                <Users className="w-5 h-5" />
                            )}
                        </div>
                        <div className="text-white">
                            <h3 className="font-bold font-unbounded text-sm uppercase">{card?.title || "Referral Program"}</h3>
                            <p className="text-xs text-white/80">{card?.subtitle || "Earn 10% from friends"}</p>
                        </div>
                    </div>

                    <Button className="w-full h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white font-bold font-unbounded uppercase tracking-wider rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] text-xs transition-all">
                        <Copy className="w-4 h-4 mr-2" />
                        {card?.buttonText || "Share Invitation"}
                    </Button>
                </div>
            </Card>
        </div>
    )
}
