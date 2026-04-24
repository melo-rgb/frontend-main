
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Helmet } from 'react-helmet-async';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { buildQuestSlug } from '@/lib/questSlug';
import { TopNav } from '@/components/dashboard/TopNav';
import { BottomTabBar } from '@/components/dashboard/BottomTabBar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Trophy, Zap, Search, ChevronDown, ChevronUp, Star, Flame, Boxes } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { apiFetch, getAuthToken } from '@/api/client';

// Helper component for styled Project Logo
const ProjectLogo = ({ name, color }: { name: string; color: string }) => {
    return (
        <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-lg border border-white/10", color)}>
            {name.substring(0, 2).toUpperCase()}
        </div>
    );
};

export function Tasks() {
    const navigate = useNavigate();
    const isAuthed = Boolean(getAuthToken());
    const [isExpanded, setIsExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeGroups, setActiveGroups] = useState<Array<{
        id: string | number;
        code?: string;
        name: string;
        title: string;
        subtitle?: string;
        totalTasks: number;
        completedTasks: number;
        logoUrl?: string;
    }>>([]);
    const fallbackActiveGroups = [
        {
            id: 1,
            code: "x9I7n",
            name: "Anome",
            title: "Anome One",
            subtitle: "",
            totalTasks: 20,
            completedTasks: 13,
            logoUrl: "",
        },
        {
            id: 2,
            code: "",
            name: "LevelUp",
            title: "Pioneer Season",
            subtitle: "",
            totalTasks: 10,
            completedTasks: 3,
            logoUrl: "",
        },
        {
            id: 3,
            code: "LUPSP",
            name: "DerpDEX",
            title: "Meme Wars S1",
            subtitle: "",
            totalTasks: 15,
            completedTasks: 14,
            logoUrl: "",
        },
        {
            id: 4,
            code: "",
            name: "TaskOn",
            title: "Collaboration Event",
            subtitle: "",
            totalTasks: 5,
            completedTasks: 1,
            logoUrl: "",
        }
    ];
    const [activeTopGroups, setActiveTopGroups] = useState<Array<{
        projectId: string | number;
        projectName: string;
        projectLogoUrl?: string;
        projectIntro?: string;
        groupId: string | number;
        groupName?: string;
        groupLogoUrl?: string;
        groupTitle?: string;
        groupSubtitle?: string;
        totalTasks: number;
        completedTasks: number;
    }>>([]);

    useEffect(() => {
        if (!isAuthed) {
            setActiveGroups([]);
            return;
        }
        let cancelled = false;
        apiFetch<{ data?: Array<any> }>("/users/task-groups/participated")
            .then((res) => {
                if (cancelled) return;
                const list = Array.isArray(res?.data) ? res.data : [];
                if (list.length === 0) {
                    setActiveGroups(fallbackActiveGroups);
                    return;
                }
                setActiveGroups(list.map((item) => ({
                    id: item.id,
                    code: item.code || "",
                    name: item.name || "",
                    title: item.title || "",
                    subtitle: item.subtitle || "",
                    totalTasks: Number(item.totalTasks || 0),
                    completedTasks: Number(item.completedTasks || 0),
                    logoUrl: item.logoUrl || "",
                })));
            })
            .catch(() => {
                setActiveGroups(fallbackActiveGroups);
            });
        return () => {
            cancelled = true;
        };
    }, [isAuthed]);

    useEffect(() => {
        let cancelled = false;
        apiFetch<{ data?: Array<any> }>("/projects/active-top-groups")
            .then((res) => {
                if (cancelled) return;
                const list = Array.isArray(res?.data) ? res.data : [];
                setActiveTopGroups(list.map((item) => ({
                    projectId: item.projectId,
                    projectName: item.projectName || "",
                    projectLogoUrl: item.projectLogoUrl || "",
                    projectIntro: item.projectIntro || "",
                    groupId: item.groupId,
                    groupName: item.groupName || "",
                    groupLogoUrl: item.groupLogoUrl || "",
                    groupTitle: item.groupTitle || "",
                    groupSubtitle: item.groupSubtitle || "",
                    totalTasks: Number(item.totalTasks || 0),
                    completedTasks: Number(item.completedTasks || 0),
                })));
            })
            .catch(() => {
                // keep empty
            });
        return () => {
            cancelled = true;
        };
    }, []);

    // Mock Data: All Projects (removed, now driven by /projects/active-top-groups)

    // Filter logic
    const visibleActiveSeasons = isExpanded ? activeGroups : activeGroups.slice(0, 3);
    const filteredProjects = activeTopGroups.filter(p =>
        p.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.projectIntro || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="relative min-h-screen pb-32 overflow-x-hidden bg-background text-foreground selection:bg-primary/30">
            {/* Global Animated Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <AnimatedBackground backgroundImage="/dashboard-bg.jpeg" enableScrollRotation={true} />
            </div>

            <Helmet>
                <title>Quests | Level Up</title>
            </Helmet>

            <TopNav />

            {/* Main Content */}
            <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen bg-transparent pt-24">

                {/* 1. My Active Seasons Section */}
                {isAuthed ? (
                <section className="px-6 mb-10">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-black font-unbounded uppercase tracking-tight flex items-center gap-2">
                            My Active Quests
                        </h2>
                    </div>

                    {/* Vertical Stack List */}
                    <div className="space-y-3">
                        {visibleActiveSeasons.map((item, index) => {
                            const total = item.totalTasks || 0;
                            const completed = item.completedTasks || 0;
                            const progress = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
                            const fallbackIcon = index % 4 === 0 ? <Zap className="w-5 h-5" /> :
                                index % 4 === 1 ? <Star className="w-5 h-5" /> :
                                    index % 4 === 2 ? <Flame className="w-5 h-5" /> :
                                        <Boxes className="w-5 h-5" />;
                            const fallbackColor = index % 4 === 0 ? "bg-gradient-to-br from-purple-600 to-indigo-600" :
                                index % 4 === 1 ? "bg-gradient-to-br from-blue-500 to-cyan-500" :
                                    index % 4 === 2 ? "bg-gradient-to-br from-pink-500 to-rose-500" :
                                        "bg-gradient-to-br from-green-500 to-emerald-500";
                            return (
                                <Card
                                    key={String(item.id)}
                                    className="p-4 border-white/30 bg-white/40 dark:bg-black/20 backdrop-blur-xl hover:bg-white/60 transition-colors cursor-pointer group shadow-sm"
                                    onClick={() => {
                                        const targetCode = String(item.code || '').trim();
                                        if (targetCode) {
                                            navigate({ to: '/quest/$code', params: { code: targetCode }, search: { tab: undefined } });
                                            return;
                                        }
                                        if (!item.id) return;
                                        const questSlug = buildQuestSlug(item.name || item.title, String(item.id));
                                        navigate({ to: '/quest/$code', params: { code: questSlug }, search: { tab: undefined } });
                                    }}
                                >
                                    <div className="flex items-center gap-4 mb-3">
                                        {/* Icon Box */}
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${fallbackColor}`}>
                                            {item.logoUrl ? (
                                                <img src={item.logoUrl} alt="logo" className="w-6 h-6 object-contain" />
                                            ) : (
                                                fallbackIcon
                                            )}
                                        </div>

                                        {/* Text Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-bold font-unbounded text-sm">{item.title}</h3>
                                                    <p className="text-xs font-medium text-muted-foreground">{item.name}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Progress Bar Row */}
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-[10px] font-bold opacity-80 items-end">
                                            <span className="text-muted-foreground">{completed}/{total} Quests Completed</span>
                                            <span className="text-primary">{progress}%</span>
                                        </div>
                                        <div className="relative h-2 w-full rounded-full bg-black/5 dark:bg-white/10">
                                            {/* Glow Effect (Light Scattering) */}
                                            <div
                                                className="absolute top-0 left-0 h-full rounded-full opacity-80 blur-[6px] transition-all duration-500 bg-gradient-to-r from-sky-300 via-amber-200 to-rose-300"
                                                style={{ width: `${progress}%` }}
                                            />
                                            {/* Actual Bar */}
                                            <div
                                                className="relative h-full rounded-full transition-all duration-500 shadow-sm bg-gradient-to-r from-sky-300 via-amber-200 to-rose-300"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Expand/Collapse Button */}
                    {activeGroups.length > 3 && (
                        <Button
                            variant="ghost"
                            className="w-full mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground h-8"
                            onClick={() => setIsExpanded(!isExpanded)}
                        >
                            {isExpanded ? (
                                <span className="flex items-center gap-1">Show Less <ChevronUp className="w-3 h-3" /></span>
                            ) : (
                                <span className="flex items-center gap-1">View All ({activeGroups.length}) <ChevronDown className="w-3 h-3" /></span>
                            )}
                        </Button>
                    )}
                </section>
                ) : null}

                {/* 2. All Projects List Section */}
                <section className="px-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-black font-unbounded uppercase tracking-tight">
                            Explore Projects
                        </h2>
                    </div>

                    {/* Search Bar */}
                    <div className="relative mb-8">
                        <input
                            type="text"
                            placeholder="Find your next quest..."
                            className="w-full h-14 pl-14 pr-6 rounded-full bg-white/40 dark:bg-black/20 border-2 border-white/20 backdrop-blur-xl focus:bg-white/60 focus:border-primary/30 outline-none focus-visible:outline-none transition-all text-base font-medium placeholder:text-muted-foreground/60 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none z-10">
                            <Search className="w-5 h-5" />
                        </div>
                    </div>

                    {/* Proejcts List */}
                    <div className="flex flex-col gap-4">
                        {filteredProjects.map((project) => (
                            <Card
                                key={String(project.groupId)}
                                className="group relative overflow-hidden rounded-[2.5rem] border-none bg-white/40 dark:bg-black/30 backdrop-blur-xl shadow-md transition-all duration-300 cursor-pointer hover:bg-white/50"
                                onClick={() => {
                                    navigate({ to: '/project/$projectId', params: { projectId: 'anome' } })
                                }}
                            >
                                <div className="p-6">
                                    {/* 1. Project Info Header */}
                                    <div className="flex items-start gap-4 mb-5">
                                        <div className="shrink-0">
                                            {project.projectLogoUrl ? (
                                                <img src={project.projectLogoUrl} alt="logo" className="w-16 h-16 rounded-2xl object-contain border border-white/10 shadow-lg" />
                                            ) : (
                                                <ProjectLogo name={project.projectName} color="bg-gradient-to-br from-violet-600 to-indigo-700" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0 pt-1">
                                            <h3 className="font-black font-unbounded text-xl leading-tight mb-1">{project.projectName}</h3>
                                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed opacity-90 font-medium">
                                                {project.projectIntro}
                                            </p>
                                        </div>
                                    </div>

                                    {/* 2. Active Season Card (The "Ticket") */}
                                    <div
                                        className="relative overflow-hidden rounded-3xl bg-white/50 dark:bg-black/40 border border-white/20 p-5 hover:bg-white/70 transition-colors cursor-pointer group/season"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (project.groupTitle === 'Anome One') {
                                                navigate({ to: '/quest/$code', params: { code: 'anome-one' }, search: { tab: 'home' } })
                                            }
                                        }}
                                    >
                                        {/* Season Header */}
                                        <div className="flex items-center justify-between mb-2">
                                            <Badge className="bg-black/5 dark:bg-white/10 text-foreground/70 hover:bg-black/10 border-none rounded-lg px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">
                                                Season Event
                                            </Badge>
                                        </div>

                                        {/* Season Title */}
                                        <div className="flex items-end justify-between gap-4">
                                            <h4 className="font-black font-unbounded text-2xl leading-none tracking-tight text-foreground transition-colors group-hover/season:text-primary">
                                                {project.groupTitle}
                                            </h4>

                                            {/* Action Icon */}
                                            <div className="w-10 h-10 min-w-10 min-h-10 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg transform group-hover/season:scale-110 group-hover/season:rotate-[-15deg] transition-all">
                                                <ArrowRight className="w-5 h-5" />
                                            </div>
                                        </div>

                                        {/* Footer / Stats */}
                                        <div className="flex items-center gap-4 mt-6">
                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                                                    <Trophy className="w-3.5 h-3.5" />
                                                </div>
                                                <span className="text-xs font-bold text-muted-foreground">
                                                    <span className="text-foreground">{project.totalTasks}</span> Tasks
                                                </span>
                                            </div>
                                            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                            <div className="text-xs font-medium text-muted-foreground truncate">
                                                Limited Time
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}

                        {filteredProjects.length === 0 && (
                            <div className="text-center py-10 text-muted-foreground text-sm">
                                No projects found matching "{searchQuery}"
                            </div>
                        )}
                    </div>
                </section>

                <div className="h-8" /> {/* Safe Spacer */}
            </main>

            <BottomTabBar />
        </div>
    );
}
