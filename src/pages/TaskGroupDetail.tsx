import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useSearch } from "@tanstack/react-router";
import { AnimatedBackground } from "@/components/ui/animated-background";
import { TopNav } from "@/components/dashboard/TopNav";
import { BottomTabBar } from "@/components/dashboard/BottomTabBar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiFetch, getAuthToken, redirectToLogin } from "@/api/client";
import { useTranslation } from "react-i18next";
import { normalizeApiLang } from "@/lib/lang";

type TaskItem = {
    id?: string | number;
    groupId?: string | number;
    code?: string;
    title?: string;
    description?: string;
    logoUrl?: string;
    actionUrl?: string;
    type?: string;
    verifyType?: string;
    rewardConfigJson?: string;
    sortOrder?: number;
    userStatus?: string;
};

type TaskGroupResponse = {
    id?: string | number;
    parentId?: string | number;
    name?: string;
    description?: string;
    status?: string;
    type?: string;
    startAt?: string;
    endAt?: string;
    priority?: number;
    sortOrder?: number;
    logoUrl?: string;
    placeholderImageUrl?: string;
    placeholderText?: string;
    userStatus?: string;
    childrenGroups?: TaskGroupResponse[];
    tasks?: TaskItem[];
};

const formatDate = (value?: string | null) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
};

export function TaskGroupDetail() {
    const { i18n } = useTranslation();
    const search = useSearch({ strict: false }) as { id?: string };
    const groupId = search?.id || "";
    const apiLang = normalizeApiLang(i18n.resolvedLanguage || i18n.language);
    const [group, setGroup] = useState<TaskGroupResponse | null>(null);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        if (!groupId) return;

        let cancelled = false;
        apiFetch<{ data?: TaskGroupResponse }>(`/users/task-groups/groups/code/${groupId}?lang=${encodeURIComponent(apiLang)}`)
            .then((res) => {
                if (cancelled) return;
                setGroup(res?.data || null);
            })
            .catch((err) => {
                const message = String((err as { message?: string }).message || "");
                if (message.includes("403")) {
                    redirectToLogin();
                }
            });

        return () => {
            cancelled = true;
        };
    }, [groupId, apiLang]);

    const tasks = group?.tasks || [];

    return (
        <div className="relative min-h-screen pb-32 overflow-x-hidden bg-background text-foreground selection:bg-primary/30">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <AnimatedBackground backgroundImage="/dashboard-bg.jpeg" enableScrollRotation={true} />
            </div>

            <Helmet>
                <title>Task Group | Level Up</title>
            </Helmet>

            <TopNav />

            <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen bg-transparent pt-24 px-6">
                <div className="rounded-3xl bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 p-6 shadow-sm">
                    <div className="flex items-center gap-4">
                        <Avatar className="w-16 h-16 border border-white/30">
                            {group?.logoUrl ? <AvatarImage src={group.logoUrl} /> : null}
                            <AvatarFallback>TG</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Task Group</p>
                            <h1 className="text-xl font-black font-unbounded tracking-tight truncate">{group?.name || "-"}</h1>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{group?.description || "-"}</p>
                        </div>
                        <Badge className="ms-auto bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-none text-[10px] font-bold uppercase tracking-widest">
                            {group?.status || "ACTIVE"}
                        </Badge>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-white/50 dark:bg-black/30 border border-white/20 p-4">
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Start</p>
                            <p className="text-sm font-semibold mt-1">{formatDate(group?.startAt)}</p>
                        </div>
                        <div className="rounded-2xl bg-white/50 dark:bg-black/30 border border-white/20 p-4">
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">End</p>
                            <p className="text-sm font-semibold mt-1">{formatDate(group?.endAt)}</p>
                        </div>
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    {tasks.map((task) => (
                        <Card
                            key={String(task.id)}
                            className="p-4 flex items-center gap-4 border-white/30 bg-white/40 dark:bg-black/20 backdrop-blur-xl hover:bg-white/60 transition-colors cursor-pointer group shadow-sm"
                            onClick={() => {
                                if (!task.id) return;
                                window.location.href = `/task?taskid=${task.id}`;
                            }}
                        >
                            <div className="w-12 h-12 rounded-2xl bg-white/40 dark:bg-black/30 flex items-center justify-center border border-white/20 overflow-hidden">
                                {task.logoUrl ? (
                                    <img src={task.logoUrl} alt="Task" className="w-6 h-6 object-contain" />
                                ) : (
                                    <span className="text-xs font-bold text-muted-foreground">T</span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold font-unbounded text-sm truncate">{task.title || "-"}</h4>
                                <p className="text-xs text-muted-foreground line-clamp-1">{task.description || "-"}</p>
                                <p className="text-[10px] text-muted-foreground mt-1">{task.userStatus || "-"}</p>
                            </div>
                            <Badge className="bg-white/10 text-muted-foreground border-none text-[10px] font-bold uppercase tracking-widest">
                                {task.type || "TASK"}
                            </Badge>
                        </Card>
                    ))}

                    {tasks.length === 0 ? (
                        <div className="rounded-2xl bg-white/40 dark:bg-black/20 border border-white/20 p-4 text-xs text-muted-foreground text-center">
                            {group?.placeholderText || "No tasks available"}
                        </div>
                    ) : null}
                </div>
            </main>

            <BottomTabBar />
        </div>
    );
}
