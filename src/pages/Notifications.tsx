
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle2, Trophy, Info, ChevronLeft, CheckCheck } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type NotificationType = "system" | "reward" | "game";

interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    time: string;
    read: boolean;
    action?: {
        label: string;
        link: string;
    };
}

const MOCK_NOTIFICATIONS: Notification[] = [
    {
        id: "1",
        type: "reward",
        title: "Quest Completed!",
        message: "You have successfully completed 'First Steps' quest. 500 Gold has been added to your wallet.",
        time: "2 mins ago",
        read: false,
        action: { label: "View Wallet", link: "/assets" }
    },
    {
        id: "2",
        type: "system",
        title: "Maintenance Scheduled",
        message: "Server maintenance will take place on Oct 25th at 00:00 UTC. Expected downtime: 2 hours.",
        time: "5 hours ago",
        read: true
    },
    {
        id: "3",
        type: "game",
        title: "New Season Started",
        message: "Anome One Season 1 is now live! Join now to compete for the prize pool.",
        time: "1 day ago",
        read: true,
        action: { label: "Play Now", link: "/quest/anome-one" }
    },
    {
        id: "4",
        type: "system",
        title: "Welcome to LevelUp!",
        message: "Thanks for joining. Verify your email to unlock all features.",
        time: "2 days ago",
        read: true
    }
];

export function Notifications() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState<"all" | NotificationType>("all");
    const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

    const filteredNotifications = notifications.filter(
        n => filter === "all" || n.type === filter
    );

    const unreadCount = notifications.filter(n => !n.read).length;
    const systemUnreadCount = notifications.filter(n => n.type === "system" && !n.read).length;
    const rewardUnreadCount = notifications.filter(n => n.type === "reward" && !n.read).length;
    // const gameUnreadCount = notifications.filter(n => n.type === "game" && !n.read).length; // If added later

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const getIcon = (type: NotificationType) => {
        switch (type) {
            case "reward": return <Trophy className="w-5 h-5 text-amber-500" />;
            case "game": return <CheckCircle2 className="w-5 h-5 text-green-500" />;
            case "system": return <Info className="w-5 h-5 text-blue-500" />;
            default: return <Bell className="w-5 h-5 text-purple-500" />;
        }
    };

    return (
        <div className="relative min-h-screen bg-background text-foreground pb-20">
            <Helmet>
                <title>Notification | Level Up</title>
            </Helmet>
            {/* Background elements to match Dashboard */}
            <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-br from-indigo-50 via-purple-50 to-amber-50 dark:from-indigo-950/20 dark:via-purple-950/20 dark:to-background" />

            {/* Custom Nav matching ProjectDetail */}
            <div className="fixed top-0 left-0 right-0 z-50 px-6 pt-6 flex items-center justify-between pointer-events-none">
                <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-muted pointer-events-auto shadow-sm border border-border/20"
                    onClick={() => window.history.length > 1 ? window.history.back() : navigate({ to: '/home' })}
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>

                <div className="flex items-center gap-3 pointer-events-auto">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={markAllAsRead}
                        className="rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-muted font-unbounded text-xs uppercase tracking-wider px-4 shadow-sm border border-border/20"
                    >
                        <CheckCheck className="w-4 h-4 mr-2" />
                        Mark all read
                    </Button>
                </div>
            </div>

            <main className="relative z-10 max-w-2xl mx-auto px-6 pt-24 pb-8">
                {/* Page Title */}
                <div className="mb-8 mt-4">
                    <h1 className="text-3xl font-black font-unbounded uppercase tracking-tight flex items-center gap-3">
                        Notifications
                    </h1>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
                    <Button
                        variant={filter === "all" ? "default" : "outline"}
                        className={cn(
                            "rounded-full font-bold font-unbounded text-xs h-8 border-2 transition-all gap-2",
                            filter === "all"
                                ? "bg-foreground text-background hover:bg-foreground/90 border-foreground"
                                : "bg-transparent border-muted hover:border-foreground"
                        )}
                        onClick={() => setFilter("all")}
                    >
                        All
                        {unreadCount > 0 && (
                            <span className={cn(
                                "flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px]",
                                filter === "all" ? "bg-background text-foreground" : "bg-foreground text-background"
                            )}>
                                {unreadCount}
                            </span>
                        )}
                    </Button>
                    <Button
                        variant={filter === "system" ? "default" : "outline"}
                        className={cn(
                            "rounded-full font-bold font-unbounded text-xs h-8 border-2 transition-all gap-2",
                            filter === "system"
                                ? "bg-foreground text-background hover:bg-foreground/90 border-foreground"
                                : "bg-transparent border-muted hover:border-foreground"
                        )}
                        onClick={() => setFilter("system")}
                    >
                        System
                        {systemUnreadCount > 0 && (
                            <span className={cn(
                                "flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px]",
                                filter === "system" ? "bg-background text-foreground" : "bg-foreground text-background"
                            )}>
                                {systemUnreadCount}
                            </span>
                        )}
                    </Button>
                    <Button
                        variant={filter === "reward" ? "default" : "outline"}
                        className={cn(
                            "rounded-full font-bold font-unbounded text-xs h-8 border-2 transition-all gap-2",
                            filter === "reward"
                                ? "bg-foreground text-background hover:bg-foreground/90 border-foreground"
                                : "bg-transparent border-muted hover:border-foreground"
                        )}
                        onClick={() => setFilter("reward")}
                    >
                        Rewards
                        {rewardUnreadCount > 0 && (
                            <span className={cn(
                                "flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px]",
                                filter === "reward" ? "bg-background text-foreground" : "bg-foreground text-background"
                            )}>
                                {rewardUnreadCount}
                            </span>
                        )}
                    </Button>
                </div>

                {/* Notifications List */}
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {filteredNotifications.length > 0 ? (
                            filteredNotifications.map((notification) => (
                                <motion.div
                                    key={notification.id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className={cn(
                                        "relative group flex gap-4 p-5 rounded-3xl border-2 transition-all cursor-pointer backdrop-blur-xl",
                                        notification.read
                                            ? "bg-card/40 border-transparent hover:bg-card/60"
                                            : "bg-card/80 border-primary/20 shadow-lg shadow-primary/5 hover:border-primary/40"
                                    )}
                                    onClick={() => {
                                        // Mark as read
                                        if (!notification.read) {
                                            setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
                                        }
                                    }}
                                >
                                    {/* Icon Box */}
                                    <div className={cn(
                                        "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border-2",
                                        notification.read
                                            ? "bg-muted/20 border-transparent grayscale opacity-50"
                                            : "bg-background border-border shadow-sm"
                                    )}>
                                        {getIcon(notification.type)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0 pt-1">
                                        <div className="flex items-start justify-between gap-2 mb-1">
                                            <h3 className={cn(
                                                "font-bold font-unbounded text-sm leading-tight",
                                                notification.read ? "text-muted-foreground" : "text-foreground"
                                            )}>
                                                {notification.title}
                                            </h3>
                                            <span className="text-[10px] font-bold text-muted-foreground/60 whitespace-nowrap">
                                                {notification.time}
                                            </span>
                                        </div>

                                        <p className={cn(
                                            "text-xs leading-relaxed mb-3",
                                            notification.read ? "text-muted-foreground/80" : "text-muted-foreground"
                                        )}>
                                            {notification.message}
                                        </p>

                                        {notification.action && (
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                className="h-7 text-xs font-bold rounded-lg bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary border-transparent"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate({ to: notification.action!.link });
                                                }}
                                            >
                                                {notification.action.label}
                                            </Button>
                                        )}
                                    </div>


                                </motion.div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="w-20 h-20 rounded-full bg-muted/20 flex items-center justify-center mb-4">
                                    <Bell className="w-8 h-8 text-muted-foreground/40" />
                                </div>
                                <h3 className="text-lg font-bold text-muted-foreground font-unbounded mb-1">No Notifications</h3>
                                <p className="text-sm text-muted-foreground/60">You are all caught up!</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
