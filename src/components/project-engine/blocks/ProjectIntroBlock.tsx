import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Volume2, VolumeOff, Globe } from 'lucide-react';
import { XIcon, FacebookIcon, DiscordIcon, TelegramIcon, TiktokIcon } from '@/components/icons/SocialIcons';
import { TaskDrawer } from '@/components/ui/task-drawer';

interface Asset {
    type: 'video' | 'image';
    url: string;
}

const socialIconMap: Record<string, React.FC<{ className?: string }>> = {
    x: XIcon,
    twitter: XIcon,
    facebook: FacebookIcon,
    discord: DiscordIcon,
    telegram: TelegramIcon,
    tiktok: TiktokIcon,
};

interface ProjectIntroProps {
    projectId?: string;
    logoUrl?: string;
    website?: { label: string; url: string };
    socials?: { platform: string; label: string; url: string }[];
    description?: { zh?: string; en?: string; vi?: string } | string;
    assets?: Asset[];
    triggerLabel?: string;
}

export const ProjectIntroBlock: React.FC<ProjectIntroProps> = ({
    projectId = '',
    logoUrl,
    website,
    socials = [],
    description,
    assets = [],
    triggerLabel,
}) => {
    const { t, i18n } = useTranslation();
    const [open, setOpen] = useState(false);
    const [muted, setMuted] = useState(true);
    const videoRef = useRef<HTMLVideoElement>(null);
    const isZh = i18n.language?.startsWith('zh');
    const isVi = i18n.language?.startsWith('vi');

    const learnMoreUrl = website?.url;
    const websiteLabel = website?.label ?? learnMoreUrl?.replace(/^https?:\/\//, '').replace(/\/$/, '');

    const displayDesc = typeof description === 'string'
        ? description
        : (isZh ? description?.zh : isVi ? description?.vi : description?.en) ?? description?.en ?? '';

    const triggerTitle = triggerLabel ?? t(`About ${projectId.toUpperCase()}`, `About ${projectId.toUpperCase()}`);

    if (!displayDesc && !logoUrl) return null;

    return (
        <>
            <div className="mt-2">
                <button
                    onClick={() => setOpen(true)}
                    className="flex items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer text-blue-400 hover:text-blue-300"
                >
                    <span>{triggerTitle}</span>
                    <ChevronRight size={12} />
                </button>
            </div>

            <TaskDrawer open={open} onOpenChange={setOpen} title="">
                <div className="flex flex-col gap-4">
                    {logoUrl && (
                        <img src={logoUrl} alt={projectId} className="h-8 w-auto max-w-[200px] object-contain self-start" />
                    )}

                    {(learnMoreUrl || socials.length > 0) && (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            {learnMoreUrl && (
                                <a href={learnMoreUrl} target="_blank" rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 hover:bg-white/10 transition-colors">
                                    <Globe size={13} className="text-white/50" />
                                    <span className="uppercase font-medium text-blue-400">{websiteLabel}</span>
                                </a>
                            )}
                            {socials.map((s, i) => {
                                const IconComp = socialIconMap[s.platform.toLowerCase()];
                                return (
                                    <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 hover:bg-white/10 transition-colors">
                                        {IconComp ? <IconComp className="w-3.5 h-3.5 text-white/50" /> : <Globe size={13} className="text-white/50" />}
                                        <span className="text-blue-400">{s.label}</span>
                                    </a>
                                );
                            })}
                        </div>
                    )}

                    <div className="text-sm leading-relaxed text-white/90 space-y-3">
                        {displayDesc.split('\n\n').map((para, i) => (
                            <p key={i} dangerouslySetInnerHTML={{
                                __html: para.replace(
                                    /\[([^\]]+)\]\(([^)]+)\)/g,
                                    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:text-blue-300 font-medium">$1</a>'
                                )
                            }} />
                        ))}
                    </div>

                    {assets.map((asset, i) =>
                        asset.type === 'video' ? (
                            <div key={i} className="relative">
                                <video
                                    ref={videoRef}
                                    src={asset.url}
                                    autoPlay
                                    muted={muted}
                                    loop
                                    playsInline
                                    className="w-full rounded-2xl"
                                />
                                <button
                                    onClick={() => {
                                        setMuted(!muted);
                                        if (videoRef.current) videoRef.current.muted = !muted;
                                    }}
                                    className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/70 transition-colors"
                                >
                                    {muted ? <VolumeOff size={14} className="text-white/70" /> : <Volume2 size={14} className="text-white/70" />}
                                </button>
                            </div>
                        ) : (
                            <img key={i} src={asset.url} alt="" className="w-full rounded-2xl object-cover" />
                        )
                    )}

                    <button
                        onClick={() => setOpen(false)}
                        className="w-full py-3 rounded-full bg-white/10 text-white/70 text-sm font-medium hover:bg-white/15 transition-colors"
                    >
                        {t('Close')}
                    </button>
                </div>
            </TaskDrawer>
        </>
    );
};
