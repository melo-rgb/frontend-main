
import { useEffect, useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trophy, CalendarCheck } from "lucide-react"
import { apiFetch } from "@/api/client"

type HomePoints = {
    id?: string | number;
    slot?: string;
    title?: string;
    buttonText?: string;
    linkType?: string;
    linkTarget?: string;
    points?: string | number;
    imageUrl?: string;
    logoUrl?: string;
};

export function MyPointsCard() {
    const [banners, setBanners] = useState<HomePoints[]>([]);

    useEffect(() => {
        let cancelled = false;
        apiFetch<{ data?: HomePoints[] }>("/home/banners")
            .then((res) => {
                if (cancelled) return;
                setBanners(res?.data || []);
            })
            .catch(() => {
                // keep fallback UI
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const pointsBanner = useMemo(
        () => banners.find((b) => b.slot === "HOME_POINTS"),
        [banners]
    );

    if (!pointsBanner) {
        return null;
    }

    const title = pointsBanner.title;
    const buttonText = pointsBanner.buttonText;
    const pointsValue = pointsBanner.points ?? "";
    const backgroundImage = pointsBanner.imageUrl || "";
    const logoImage = pointsBanner.logoUrl || "";

    return (
        <div className="px-6 mb-10">
            <Card
                className="relative overflow-hidden border border-white/10 bg-white/5 dark:bg-black/20 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.1)] transition-all duration-300 cursor-pointer group rounded-3xl"
                onClick={() => {
                    if (!pointsBanner.linkTarget) return;
                    if (pointsBanner.linkType === "URL") {
                        window.location.href = pointsBanner.linkTarget;
                        return;
                    }
                    if (pointsBanner.linkType === "TASK") {
                        window.location.href = `/task?taskid=${pointsBanner.linkTarget}`;
                        return;
                    }
                    if (pointsBanner.linkType === "TASKGROUP") {
                        window.location.href = `/quest/${pointsBanner.linkTarget}`;
                    }
                }}
            >
                {/* Background with fluid gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-900 to-black opacity-95"></div>
                {backgroundImage ? (
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay"
                        style={{ backgroundImage: `url('${backgroundImage}')` }}
                    />
                ) : null}

                {/* Visual texture */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/30 transition-colors duration-700"></div>

                <div className="relative p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold text-white/60 tracking-widest uppercase font-unbounded mb-1">{title}</p>
                            <h2 className="text-4xl font-black font-unbounded tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
                                {pointsValue}
                            </h2>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center border border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                            {logoImage ? (
                                <img src={logoImage} alt="Logo" className="w-6 h-6 object-contain" />
                            ) : (
                                <Trophy className="w-6 h-6 text-yellow-500" />
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mt-4">
                        <Button
                            className="flex-1 bg-white hover:bg-neutral-200 text-neutral-900 font-unbounded text-[11px] font-bold uppercase tracking-widest h-11 rounded-full shadow-[0_4px_14px_rgba(255,255,255,0.1)] transition-all group-hover:translate-y-[-2px]"
                        >
                            <CalendarCheck className="w-4 h-4 mr-2" />
                            {buttonText}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    )
}
