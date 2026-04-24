import { Home, Gamepad2, Layers, MessageSquare, Newspaper, Gift, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { Link, useLocation } from "@tanstack/react-router"

export function BottomTabBar() {
    const pathname = useLocation({ select: (location) => location.pathname })

    return (
        <div className="fixed bottom-6 left-0 right-0 z-50 px-6 pointer-events-none">
            <div className="flex items-center justify-between max-w-[480px] mx-auto pointer-events-auto gap-4">
                {/* Left Group: Navigation */}
                <div className="flex items-center gap-1 flex-1 p-1 bg-white/80 dark:bg-black/60 backdrop-blur-3xl border border-white/40 dark:border-white/10 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.12)] overflow-hidden">
                    <Link to="/home" className="flex-1">
                        <button className={cn("flex items-center justify-center rounded-full w-full h-12 transition-all duration-300 outline-none", pathname === '/home' ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-md hover:bg-neutral-800 dark:hover:bg-neutral-200" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white active:bg-black/5 dark:active:bg-white/10 hover:bg-black/5 dark:hover:bg-white/5")}>
                            <Home className="w-5 h-5" />
                        </button>
                    </Link>
                    <Link to="/tasks" className="flex-1">
                        <button className={cn("flex items-center justify-center rounded-full w-full h-12 transition-all duration-300 outline-none", pathname === '/tasks' ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-md hover:bg-neutral-800 dark:hover:bg-neutral-200" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white active:bg-black/5 dark:active:bg-white/10 hover:bg-black/5 dark:hover:bg-white/5")}>
                            <Layers className="w-5 h-5" />
                        </button>
                    </Link>
                    <Link to="/games" className="flex-1">
                        <button className={cn("flex items-center justify-center rounded-full w-full h-12 transition-all duration-300 outline-none", pathname.startsWith('/games') ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-md hover:bg-neutral-800 dark:hover:bg-neutral-200" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white active:bg-black/5 dark:active:bg-white/10 hover:bg-black/5 dark:hover:bg-white/5")}>
                            <Gamepad2 className="w-5 h-5" />
                        </button>
                    </Link>
                </div>

                {/* Right Group: Earn Menu */}
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            className="shrink-0 rounded-full h-14 pl-5 pr-7 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-white border-2 border-white/20 shadow-[0_0_20px_rgba(234,179,8,0.4)] backdrop-blur-xl animate-pulse-slow active:scale-95 transition-transform bg-origin-border"
                        >
                            <Gift className="!w-5 !h-5 mr-2 animate-bounce" />
                            <span className="font-bold font-unbounded uppercase tracking-wider text-sm">Earn</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        side="top"
                        className="w-56 mb-4 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-3xl border-white/20 p-2 rounded-2xl shadow-xl"
                    >
                        <DropdownMenuItem className="flex items-center gap-3 p-3 rounded-xl cursor-default opacity-80 group/item">
                            <div className="relative w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden border border-white/60 bg-gradient-to-br from-blue-50/50 to-yellow-50/50 backdrop-blur-xl shadow-sm">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-amber-400/10" />
                                <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-gradient-to-b from-white/40 to-transparent rotate-45 pointer-events-none" />
                                <Newspaper className="relative z-10 w-4.5 h-4.5 text-slate-800 dark:text-slate-200 drop-shadow-sm" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <h5 className="font-bold font-unbounded text-sm group-hover/item:text-primary transition-colors">Feed</h5>
                                    <Badge variant="secondary" className="text-[9px] h-4 px-1 rounded-sm bg-muted text-muted-foreground">
                                        Soon
                                    </Badge>
                                </div>
                                <p className="text-[10px] text-muted-foreground">Content to earn</p>
                            </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="flex items-center gap-3 p-3 rounded-xl cursor-default opacity-80 group/item">
                            <div className="relative w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden border border-white/60 bg-gradient-to-br from-blue-50/50 to-yellow-50/50 backdrop-blur-xl shadow-sm">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-amber-400/10" />
                                <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-gradient-to-b from-white/40 to-transparent rotate-45 pointer-events-none" />
                                <Zap className="relative z-10 w-4.5 h-4.5 text-slate-800 dark:text-slate-200 drop-shadow-sm" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <h5 className="font-bold font-unbounded text-sm group-hover/item:text-primary transition-colors">Boost</h5>
                                    <Badge variant="secondary" className="text-[9px] h-4 px-1 rounded-sm bg-muted text-muted-foreground">
                                        Soon
                                    </Badge>
                                </div>
                                <p className="text-[10px] text-muted-foreground">Boost to earn</p>
                            </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="flex items-center gap-3 p-3 rounded-xl cursor-default opacity-80 group/item">
                            <div className="relative w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden border border-white/60 bg-gradient-to-br from-blue-50/50 to-yellow-50/50 backdrop-blur-xl shadow-sm">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-amber-400/10" />
                                <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-gradient-to-b from-white/40 to-transparent rotate-45 pointer-events-none" />
                                <MessageSquare className="relative z-10 w-4.5 h-4.5 text-slate-800 dark:text-slate-200 drop-shadow-sm" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <h5 className="font-bold font-unbounded text-sm group-hover/item:text-primary transition-colors">AI Frens</h5>
                                    <Badge variant="secondary" className="text-[9px] h-4 px-1 rounded-sm bg-muted text-muted-foreground">
                                        Soon
                                    </Badge>
                                </div>
                                <p className="text-[10px] text-muted-foreground">Chat to earn</p>
                            </div>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    )
}
