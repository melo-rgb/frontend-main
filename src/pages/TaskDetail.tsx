import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useSearch } from "@tanstack/react-router";
import { AnimatedBackground } from "@/components/ui/animated-background";
import { TopNav } from "@/components/dashboard/TopNav";
import { BottomTabBar } from "@/components/dashboard/BottomTabBar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiFetch, getAuthToken, redirectToLogin } from "@/api/client";
import { useTranslation } from "react-i18next";
import { getFacebookTrackingData } from "@/lib/facebookTracking";

type TaskDetailResponse = {
    id?: string | number;
    projectId?: string | number;
    groupId?: string | number;
    code?: string;
    title?: string;
    description?: string;
    logoUrl?: string;
    actionUrl?: string;
    type?: string;
    projectName?: string;
    projectStatus?: string;
    projectLogoUrl?: string;
    startAt?: string;
    endAt?: string;
    sortOrder?: number;
    userStatus?: string;
    canSubmit?: boolean;
    rewardPoints?: string | number;
    progressCurrent?: string | number;
    progressTotal?: string | number;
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

const formatProgress = (value: string | number | undefined, t: (key: string) => string) => {
    if (value === 0 || value === "0") return t("In Progress");
    if (value === 1 || value === "1") return t("Completed");
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
};

export function TaskDetail() {
    const { t } = useTranslation();
    const search = useSearch({ strict: false }) as { taskid?: string };
    const taskId = search?.taskid || "";
    const [task, setTask] = useState<TaskDetailResponse | null>(null);
    const [canSubmit, setCanSubmit] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [submitMessage, setSubmitMessage] = useState<string>("");

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            redirectToLogin();
            return;
        }
        if (!taskId) return;

        let cancelled = false;
        apiFetch<{ data?: TaskDetailResponse }>(`/users/task-groups/tasks/${taskId}`)
            .then((res) => {
                if (cancelled) return;
                const data = res?.data || null;
                setTask(data);
                setCanSubmit(Boolean(data?.canSubmit));
            })
            .catch((err) => {
                if (err && typeof err === "object") {
                    const message = String((err as { message?: string }).message || "");
                    if (message.includes("403")) {
                        redirectToLogin();
                        return;
                    }
                }
            });

        return () => {
            cancelled = true;
        };
    }, [taskId]);

    const handleSubmit = async () => {
        if (!taskId || isSubmitting) return;
        setIsSubmitting(true);
        setSubmitMessage("");
        try {
            const res = await apiFetch<{
                code?: string | number;
                message?: string;
                data?: TaskDetailResponse;
            }>(`/users/task-groups/tasks/${taskId}/submit`, {
                method: "POST",
                body: JSON.stringify(getFacebookTrackingData()),
            });

            const code = String(res?.code ?? "");
            if (code === "0") {
                setTask(res?.data || null);
                setCanSubmit(Boolean(res?.data?.canSubmit));
                setSubmitMessage(t("Task completed"));
                return;
            }

            if (code === "40001") {
                const msg = res?.message || "";
                if (msg.includes("今日")) {
                    setSubmitMessage(t("Completed today"));
                } else {
                    setSubmitMessage(t("Already completed"));
                }
                return;
            }

            setSubmitMessage(res?.message || t("Submit failed"));
        } catch (err) {
            const message = String((err as { message?: string }).message || "");
            if (message.includes("403")) {
                redirectToLogin();
                return;
            }
            setSubmitMessage(t("Submit failed"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen pb-32 overflow-x-hidden bg-background text-foreground selection:bg-primary/30">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <AnimatedBackground backgroundImage="/dashboard-bg.jpeg" enableScrollRotation={true} />
            </div>

            <Helmet>
                <title>Task Detail | Level Up</title>
            </Helmet>

            <TopNav />

            <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen bg-transparent pt-24 px-6">
                <div className="rounded-3xl bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 p-6 shadow-sm">
                    <div className="flex items-center gap-4">
                        <Avatar className="w-14 h-14 border border-white/30">
                            {task?.projectLogoUrl ? <AvatarImage src={task.projectLogoUrl} /> : null}
                            <AvatarFallback>PJ</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Project</p>
                            <h2 className="text-lg font-black font-unbounded tracking-tight truncate">{task?.projectName || "-"}</h2>
                        </div>
                        <Badge className="ms-auto bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-none text-[10px] font-bold uppercase tracking-widest">
                            {task?.projectStatus || "ACTIVE"}
                        </Badge>
                    </div>
                </div>

                <div className="mt-6 rounded-3xl bg-white/60 dark:bg-black/40 backdrop-blur-xl border border-white/20 p-6 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Task</p>
                            <h1 className="text-2xl font-black font-unbounded tracking-tight leading-tight">
                                {task?.title || "-"}
                            </h1>
                        </div>
                    </div>

                    <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                        {task?.description || "-"}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-white/50 dark:bg-black/30 border border-white/20 p-4">
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Reward</p>
                            <p className="text-lg font-black text-primary mt-1">{task?.rewardPoints ?? "-"}</p>
                        </div>
                        <div className="rounded-2xl bg-white/50 dark:bg-black/30 border border-white/20 p-4">
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Progress</p>
                            <p className="text-lg font-black mt-1">{formatProgress(task?.progressCurrent, t)}</p>
                        </div>
                        <div className="rounded-2xl bg-white/50 dark:bg-black/30 border border-white/20 p-4">
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Start</p>
                            <p className="text-sm font-semibold mt-1">{formatDate(task?.startAt)}</p>
                        </div>
                        <div className="rounded-2xl bg-white/50 dark:bg-black/30 border border-white/20 p-4">
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">End</p>
                            <p className="text-sm font-semibold mt-1">{formatDate(task?.endAt)}</p>
                        </div>
                    </div>

                    <div className="mt-6">
                        {canSubmit ? (
                            <Button
                                className="w-full h-12 bg-primary text-primary-foreground font-bold font-unbounded uppercase tracking-wider rounded-2xl"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? t("Submitting") : t("Complete Task")}
                            </Button>
                        ) : (
                            <div className="w-full h-12 flex items-center justify-center rounded-2xl bg-white/10 text-muted-foreground text-xs font-bold uppercase tracking-wider">
                                {t("Unable to complete task")}
                            </div>
                        )}
                        {submitMessage ? (
                            <p className="mt-3 text-center text-xs text-muted-foreground">
                                {submitMessage}
                            </p>
                        ) : null}
                    </div>
                </div>
            </main>

            <BottomTabBar />
        </div>
    );
}
