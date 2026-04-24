
// import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { LayoutGrid, Home, Gamepad2, Users, PartyPopper } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { NavTab } from '@/types/project-engine';

export interface ProjectBottomNavProps {
    tabs: NavTab[];
    showPlatformMenu?: boolean;
    activeTab: string;
    onTabChange: (id: string) => void;
    className?: string;
}

// Map strings to Icon components
const IconMap: Record<string, React.FC<any>> = {
    'Home': Home,
    'PartyPopper': PartyPopper,
    'Users': Users,
    'Sparkles': Gamepad2,
    'Gamepad2': Gamepad2,
};

export function ProjectBottomNav({ tabs, showPlatformMenu = false, activeTab, onTabChange }: ProjectBottomNavProps) {
    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 pt-2 pointer-events-none bg-gradient-to-t from-[var(--pj-background)] to-transparent">
            {/* Nav Container */}
            <div className={cn(
                "pointer-events-auto flex items-center rounded-full bg-[var(--pj-card-bg)]/80 border border-[var(--pj-text-muted)]/20 shadow-2xl",
                showPlatformMenu ? "gap-3 p-1.5" : "px-6 py-[2px]"
            )}>

                {/* Left: Launcher */}
                {showPlatformMenu && (
                    <>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[var(--pj-text)] shrink-0"
                                >
                                    <LayoutGrid className="w-5 h-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-56 mb-2 bg-[#1a1a1a] border-white/10 text-white backdrop-blur-xl">
                                <DropdownMenuItem onClick={() => navigate({ to: '/home' })} className="cursor-pointer focus:bg-white/10 focus:text-white">
                                    <LayoutGrid className="mr-2 h-4 w-4" /> {t('Dashboard')}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigate({ to: '/project/$projectId', params: { projectId: 'anome' } })} className="cursor-pointer focus:bg-white/10 focus:text-white">
                                    <Home className="mr-2 h-4 w-4" /> {t('ANOME Page')}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-white/10" />
                                <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">{t('Other Active Seasons')}</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => { }} className="cursor-pointer focus:bg-white/10 focus:text-white opacity-50">
                                    <Gamepad2 className="mr-2 h-4 w-4" /> {t('LevelUp: Pioneer')}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { }} className="cursor-pointer focus:bg-white/10 focus:text-white opacity-50">
                                    <PartyPopper className="mr-2 h-4 w-4" /> {t('DerpDEX: Meme Wars')}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <div className="w-px h-6 bg-[var(--pj-text-muted)]/20 mx-1" />
                    </>
                )}

                {/* Right: Custom Tabs */}
                <div className={cn(showPlatformMenu ? "flex items-center gap-1" : "grid grid-cols-3 w-full")}>
                    {tabs.map((tab) => {
                        const iconKey = (tab.icon || tab.label || 'Home') as string;
                        const Icon = IconMap[iconKey] || Home;
                        const isActive = activeTab === tab.id;
                        const hasCustomIcon = Boolean(tab.iconUrl);
                        const currentIconUrl = isActive && tab.activeIconUrl ? tab.activeIconUrl : tab.iconUrl;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => onTabChange(tab.id)}
                                className={cn(
                                    "flex flex-col items-center justify-center px-4 py-2 rounded-2xl transition-all duration-300 min-w-0",
                                    isActive
                                        ? "text-[#BE75FF]"
                                        : "text-[var(--pj-text-muted)] hover:text-[var(--pj-text)]"
                                )}
                            >
                                {hasCustomIcon ? (
                                    <img
                                        src={currentIconUrl}
                                        alt={tab.label}
                                        className="w-[34px] h-[28px]"
                                    />
                                ) : (
                                    <Icon className="w-[22px] h-[22px] mb-1" />
                                )}
                                <span className="text-[13px] font-bold uppercase leading-[18px] font-[Montserrat] text-center">{t(tab.label)}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
