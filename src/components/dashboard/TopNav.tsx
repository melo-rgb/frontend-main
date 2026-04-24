
import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Sidebar } from "@/components/dashboard/Sidebar"
import { getAuthToken, getUserAvatar, getUserNickname, redirectToLogin } from "@/api/client"
import { useTranslation } from "react-i18next"
import { toastManager } from "@/components/ui/toast"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface TopNavProps {
    className?: string;
    theme?: 'light' | 'dark';
    logoSrc?: string;
    projectLogo?: string;
    enableLogoBox?: boolean;
    hideLogin?: boolean;
    scrollContainer?: HTMLElement | null;
    hideLanguageSwitcher?: boolean;
}

export function TopNav({ className, theme = 'light', logoSrc = "/logo-text-black.png", projectLogo, enableLogoBox = false, hideLogin = false, scrollContainer = null, hideLanguageSwitcher = false }: TopNavProps) {
    const [isScrolled, setIsScrolled] = useState(false)
    const isAuthed = Boolean(getAuthToken())
    const userAvatar = getUserAvatar()
    const nickname = getUserNickname()
    const fallbackText = nickname ? nickname.slice(0, 2).toUpperCase() : (isAuthed ? "ME" : "G")
    const { t, i18n } = useTranslation()

    const currentLogo = (isScrolled && projectLogo) ? projectLogo : logoSrc;
    const shouldEnlargeDefaultLogo = enableLogoBox ? false : !isScrolled;

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = scrollContainer ? scrollContainer.scrollTop : window.scrollY
            setIsScrolled(scrollTop > 10)
        }
        handleScroll()
        const target = scrollContainer || window
        target.addEventListener("scroll", handleScroll)
        return () => target.removeEventListener("scroll", handleScroll)
    }, [scrollContainer])

    // Logo element used across different states
    const logoElement = (
        <div className={cn(
            "flex items-center justify-center w-auto rounded-xl backdrop-blur-sm border transition-all duration-300",
            enableLogoBox
                ? cn(
                    "h-10 p-2",
                    isScrolled
                        ? "bg-transparent border-transparent"
                        : "bg-black/20 border-white/20 dark:bg-white/10 cursor-pointer hover:bg-black/30 dark:hover:bg-white/20"
                )
                : (
                    isScrolled
                        ? "h-6 border-transparent"
                        : "h-10 bg-black/20 border-white/20 dark:bg-white/10 p-2 cursor-pointer hover:bg-black/30 dark:hover:bg-white/20"
                )
        )}>
            <img
                src={currentLogo}
                alt="Logo"
                className={cn(
                    "w-auto h-full object-contain",
                    shouldEnlargeDefaultLogo && "scale-150 origin-center"
                )}
            />
        </div>
    )

    return (
        <div className={cn(
            "fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 transition-all duration-300",
            isScrolled
                ? (theme === 'dark' ? "bg-black/80 backdrop-blur-md border-b border-white/10 shadow-sm" : "bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-white/10 shadow-sm")
                : "bg-transparent border-transparent",
            className
        )}>
            {/* Left: Logo */}
            <div className="flex items-center gap-2">
                {enableLogoBox ? (
                    !isScrolled ? (
                        <DropdownMenu modal={false}>
                            <DropdownMenuTrigger asChild>
                                {logoElement}
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" sideOffset={8} className="w-48 bg-black/90 backdrop-blur-xl border-white/10 text-white">
                                <DropdownMenuItem
                                    onSelect={(event) => {
                                        event.preventDefault()
                                        toastManager.add({
                                            title: t("Coming Soon"),
                                            description: t("Stay tuned for updates!"),
                                            type: "info",
                                        })
                                    }}
                                >
                                    Level Up Platform
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        logoElement
                    )
                ) : (
                    <img
                        src={currentLogo}
                        alt="Logo"
                        className={cn(
                            "h-7 w-auto object-contain",
                            shouldEnlargeDefaultLogo && "scale-150 origin-left"
                        )}
                    />
                )}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-4">

                {/* Avatar / Account */}
                {isAuthed ? (
                    <Sidebar
                        hideLanguageSwitcher={hideLanguageSwitcher}
                        trigger={(
                            <button
                                className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                aria-label="Open account menu"
                            >
                                <Avatar className="w-8 h-8 border-2 border-white/20 cursor-pointer hover:scale-105 transition-transform bg-white/50 backdrop-blur-md">
                                    {userAvatar ? (
                                        <AvatarImage src={userAvatar} />
                                    ) : (
                                        <AvatarImage src="https://github.com/shadcn.png" />
                                    )}
                                    <AvatarFallback className="text-white bg-linear-to-br from-rose-400 via-fuchsia-500 to-indigo-500">
                                        {fallbackText}
                                    </AvatarFallback>
                                </Avatar>
                            </button>
                        )}
                    />
                ) : (
                    <div className="flex items-center gap-2">
                        {!hideLanguageSwitcher ? (
                            <DropdownMenu modal={false}>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center gap-1 font-bold text-xs px-2 py-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-neutral-800 dark:text-neutral-200 uppercase">
                                        {i18n.language?.split('-')[0].toUpperCase() || 'EN'}
                                        <svg className="w-3 h-3 opacity-60 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-[140px] bg-white dark:bg-neutral-900 border-black/5 dark:border-white/10 rounded-xl shadow-xl">
                                    {[
                                        { code: 'en', label: 'English' },
                                        { code: 'zh-TW', label: '繁體中文' },
                                        { code: 'vi', label: 'Tiếng Việt' },
                                        { code: 'ja', label: '日本語' },
                                        { code: 'id', label: 'Indonesian' },
                                        { code: 'fr', label: 'Français' },
                                        { code: 'de', label: 'Deutsch' },
                                    ].map((lang) => (
                                        <DropdownMenuItem
                                            key={lang.code}
                                            onClick={() => i18n.changeLanguage(lang.code)}
                                            className="cursor-pointer font-medium"
                                        >
                                            {lang.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : null}

                        {!hideLogin && (
                            <Button
                                size="sm"
                                className="rounded-full font-bold px-6"
                                onClick={() => redirectToLogin()}
                            >
                                {t('Login')}
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
