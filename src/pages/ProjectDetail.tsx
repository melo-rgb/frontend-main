
import { useParams, useNavigate } from '@tanstack/react-router';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Trophy, Share2, ChevronLeft, Star, Zap, ShieldCheck, UserPlus } from 'lucide-react';
// import { AnimatedBackground } from '@/components/ui/animated-background';
import { ProjectHeaderBlock } from '@/components/project-engine/blocks/ProjectHeaderBlock';
import { FeedBlock } from '@/components/project-engine/blocks/FeedBlock';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { buildQuestSlug } from '@/lib/questSlug';

export function ProjectDetail() {
    useParams({ strict: false });
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'feed' | 'quests'>('feed');

    // Mock Project Data (Ideally fetched by ID)
    const projectData = {
        title: 'Anome',
        description: "Anome is the world's first UGC NFT gaming metaverse, empowering players to create, own, and trade their assets in a decentralized economy.",
        logo: '/projects-assets/anome/avatar.svg',
        tags: [
            { label: 'Binance Alpha', icon: 'binance' },
            { label: 'CertiK GameFi Top5', icon: 'certik' },
            { label: 'Hot', icon: 'fire' }
        ] as any[],
        activeSeason: {
            id: 'anome-one',
            name: 'Anome One',
            status: 'Live',
            questsCount: 12,
            type: 'Season Event'
        }
    };

    return (
        <div className="relative min-h-screen pb-32 overflow-x-hidden bg-background text-foreground">
            <Helmet>
                <title>{`${projectData.title} Profile | Level Up`}</title>
            </Helmet>
            {/* Global CSS Gradient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-br from-indigo-100 via-purple-50 to-amber-50 dark:from-indigo-950/50 dark:via-purple-950/50 dark:to-background" />
            <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-purple-500/20 via-blue-400/20 to-transparent blur-3xl transform -translate-y-1/4 -translate-x-1/4" />
            <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(at_top_right,_var(--tw-gradient-stops))] from-amber-400/20 via-orange-300/20 to-transparent blur-3xl transform -translate-y-1/4 translate-x-1/4" />
            <div className="fixed inset-0 z-0 pointer-events-none bg-background/30 backdrop-blur-[100px]" />

            {/* Custom Nav for Project Page */}
            <div className="fixed top-0 left-0 right-0 z-50 px-6 pt-6 flex items-center justify-between pointer-events-none">
                <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-muted pointer-events-auto shadow-sm border border-border/20"
                    onClick={() => navigate({ to: '/tasks' })}
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>

                <div className="flex items-center gap-3 pointer-events-auto">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-muted font-unbounded text-xs uppercase tracking-wider px-4 shadow-sm border border-border/20"
                    >
                        <Star className="w-4 h-4 mr-2" />
                        Follow
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-muted shadow-sm border border-border/20"
                    >
                        <Share2 className="w-5 h-5" />
                    </Button>
                </div>
            </div>

            <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen bg-transparent pt-24">

                {/* 1. Project Header */}
                <ProjectHeaderBlock
                    title={projectData.title}
                    description={projectData.description}
                    logo={projectData.logo}
                    tags={projectData.tags}
                    links={[
                        { label: 'Website', url: 'https://anome.io' },
                        { label: 'Twitter', url: 'https://twitter.com/anome_io' },
                    ]}
                />

                {/* 1.5 Horizontal In Progress Quest Section */}
                <div className="mt-12 mb-8 pl-6">
                    {/* Section Header */}
                    <div
                        className="mb-4 pr-6 cursor-pointer group"
                        onClick={() => {
                            const questSlug = buildQuestSlug(projectData.activeSeason.name, projectData.activeSeason.id);
                            navigate({ to: '/quest/$code', params: { code: questSlug }, search: { tab: 'home' } });
                        }}
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                            <span className="text-xs font-black font-unbounded uppercase tracking-widest text-amber-500">IN PROGRESS QUEST</span>
                        </div>
                        <h3 className="text-2xl font-black font-unbounded text-foreground leading-tight drop-shadow-sm group-hover:text-primary transition-colors">
                            Anome One Odyssey
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-bold mt-1">
                            <span>Season One</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-border" />
                            <span className="text-amber-500 font-extrabold">1,000,000 VND Pool</span>
                            <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </div>
                    </div>

                    <div className="flex overflow-x-auto pb-6 gap-3 no-scrollbar pr-6 snap-x">
                        {/* Task Card 1 */}
                        <div className="snap-center shrink-0 w-[200px] p-4 rounded-[20px] bg-card/60 border-2 border-amber-500/20 backdrop-blur-xl relative overflow-hidden group hover:bg-card/80 transition-all cursor-pointer shadow-sm">
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative z-10 flex flex-col h-full gap-3">
                                <div className="flex items-start justify-between">
                                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                                        <Zap className="w-4 h-4" />
                                    </div>
                                    <Badge className="bg-amber-500/20 text-amber-600 border-none text-[9px] px-1.5 h-5 font-bold">GAME</Badge>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-foreground line-clamp-2 mb-1">Play Destiny Round</h4>
                                    <p className="text-xs font-bold text-amber-500">+10,000 Gold</p>
                                </div>
                            </div>
                        </div>

                        {/* Task Card 2 */}
                        <div className="snap-center shrink-0 w-[200px] p-4 rounded-[20px] bg-card/60 border-2 border-blue-500/20 backdrop-blur-xl relative overflow-hidden group hover:bg-card/80 transition-all cursor-pointer shadow-sm">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative z-10 flex flex-col h-full gap-3">
                                <div className="flex items-start justify-between">
                                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                        <Share2 className="w-4 h-4" />
                                    </div>
                                    <Badge className="bg-blue-500/20 text-blue-600 border-none text-[9px] px-1.5 h-5 font-bold">SOCIAL</Badge>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-foreground line-clamp-2 mb-1">Share Referral Link</h4>
                                    <p className="text-xs font-bold text-blue-500">+5,000 Gold</p>
                                </div>
                            </div>
                        </div>

                        {/* Task Card 3 */}
                        <div className="snap-center shrink-0 w-[200px] p-4 rounded-[20px] bg-card/60 border-2 border-purple-500/20 backdrop-blur-xl relative overflow-hidden group hover:bg-card/80 transition-all cursor-pointer shadow-sm">
                            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative z-10 flex flex-col h-full gap-3">
                                <div className="flex items-start justify-between">
                                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
                                        <UserPlus className="w-4 h-4" />
                                    </div>
                                    <Badge className="bg-purple-500/20 text-purple-600 border-none text-[9px] px-1.5 h-5 font-bold">INVITE</Badge>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-foreground line-clamp-2 mb-1">Bind User Email</h4>
                                    <p className="text-xs font-bold text-purple-500">+2,000 Gold</p>
                                </div>
                            </div>
                        </div>

                        {/* Task Card 4 */}
                        <div className="snap-center shrink-0 w-[200px] p-4 rounded-[20px] bg-card/60 border-2 border-green-500/20 backdrop-blur-xl relative overflow-hidden group hover:bg-card/80 transition-all cursor-pointer shadow-sm opacity-90">
                            <div className="relative z-10 flex flex-col h-full gap-3">
                                <div className="flex items-start justify-between">
                                    <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-500 flex items-center justify-center">
                                        <ShieldCheck className="w-4 h-4" />
                                    </div>
                                    <Badge className="bg-green-500/20 text-green-600 border-none text-[9px] px-1.5 h-5 font-bold">VERIFY</Badge>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-foreground line-clamp-2 mb-1">Verify Wallet</h4>
                                    <p className="text-xs font-bold text-green-500">+1,000 Gold</p>
                                </div>
                            </div>
                        </div>

                        {/* Task Card 5 */}
                        <div className="snap-center shrink-0 w-[200px] p-4 rounded-[20px] bg-card/60 border-2 border-red-500/20 backdrop-blur-xl relative overflow-hidden group hover:bg-card/80 transition-all cursor-pointer shadow-sm opacity-90">
                            <div className="relative z-10 flex flex-col h-full gap-3">
                                <div className="flex items-start justify-between">
                                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                                        <Trophy className="w-4 h-4" />
                                    </div>
                                    <Badge className="bg-red-500/20 text-red-600 border-none text-[9px] px-1.5 h-5 font-bold">EPIC</Badge>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-foreground line-clamp-2 mb-1">Win First Battle</h4>
                                    <p className="text-xs font-bold text-red-500">+50,000 Gold</p>
                                </div>
                            </div>
                        </div>

                        {/* View More Card */}
                        <div className="snap-center shrink-0 w-[120px] p-4 rounded-[20px] bg-white/5 border border-white/10 backdrop-blur-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/10 transition-colors group">
                            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <ArrowRight className="w-5 h-5 text-white/40" />
                            </div>
                            <span className="text-xs font-bold text-white/40 uppercase tracking-wide text-center">View<br />All Tasks</span>
                        </div>
                    </div>
                </div>

                {/* 2. Tabs */}
                <div className="sticky top-[60px] z-40 bg-background/0 backdrop-blur-sm border-b border-white/5 px-6 pt-2 pb-0 mb-6">
                    <div className="flex items-center gap-8">
                        <button
                            onClick={() => setActiveTab('feed')}
                            className={cn(
                                "pb-3 text-sm font-bold font-unbounded relative transition-colors",
                                activeTab === 'feed' ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            Feed
                            {activeTab === 'feed' && (
                                <motion.div
                                    layoutId="activeTabIndicator"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 shadow-[0_0_10px_theme(colors.purple.500)] rounded-full"
                                />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('quests')}
                            className={cn(
                                "pb-3 text-sm font-bold font-unbounded relative transition-colors",
                                activeTab === 'quests' ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            Quests
                            {activeTab === 'quests' && (
                                <motion.div
                                    layoutId="activeTabIndicator"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 shadow-[0_0_10px_theme(colors.purple.500)] rounded-full"
                                />
                            )}
                        </button>
                    </div>
                </div>

                <div className="px-6 min-h-[500px]">
                    {activeTab === 'quests' ? (
                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4">Active Seasons</h3>

                            {/* Active Season Card */}
                            <div
                                className="relative overflow-hidden rounded-3xl bg-card/60 backdrop-blur-md border border-border p-5 hover:bg-muted/40 transition-colors cursor-pointer group"
                        onClick={() => {
                            const questSlug = buildQuestSlug(projectData.activeSeason.name, projectData.activeSeason.id);
                            navigate({ to: '/quest/$code', params: { code: questSlug }, search: { tab: 'home' } });
                        }}
                    >
                                {/* Season Header */}
                                <div className="flex items-center justify-between mb-2">
                                    <Badge className="bg-white/10 text-white/70 border-none rounded-lg px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">
                                        {projectData.activeSeason.type}
                                    </Badge>
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                        <span className="text-[10px] font-bold text-green-500 uppercase tracking-wider">{projectData.activeSeason.status}</span>
                                    </div>
                                </div>

                                {/* Season Title */}
                                <div className="flex items-end justify-between gap-4">
                                    <h4 className="font-black font-unbounded text-2xl leading-none tracking-tight text-foreground transition-colors group-hover:text-primary">
                                        {projectData.activeSeason.name}
                                    </h4>

                                    {/* Action Icon */}
                                    <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 group-hover:rotate-[-15deg] transition-all">
                                        <ArrowRight className="w-5 h-5" />
                                    </div>
                                </div>

                                {/* Footer / Stats */}
                                <div className="flex items-center gap-4 mt-6">
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/20 text-amber-500">
                                            <Trophy className="w-3.5 h-3.5" />
                                        </div>
                                        <span className="text-xs font-bold text-muted-foreground">
                                            <span className="text-foreground">{projectData.activeSeason.questsCount}</span> Quests
                                        </span>
                                    </div>
                                    <span className="h-1 w-1 rounded-full bg-border" />
                                    <div className="text-xs font-medium text-muted-foreground truncate">
                                        Limited Time
                                    </div>
                                </div>
                            </div>

                        </div>
                    ) : (
                        <FeedBlock projectTitle={projectData.title} />
                    )}
                </div>

            </main>
        </div>
    );
}
